import type { PainEntry, SessionRecord } from '@/entities/program';
import type { Subscription, trialWindow } from '@/entities/purchase';
import type { Translate } from '@/shared/lib/i18n';

type Trial = NonNullable<ReturnType<typeof trialWindow>>;
type Renewal = 'on' | 'off' | 'family' | 'unknown';
type Session = Pick<SessionRecord, 'id' | 'startedAt' | 'completedAt' | 'source' | 'exercises' | 'minutes' | 'inSessionPain'>;
export type Reading = { at: number; score: number };

const DAY_MS = 86_400_000;
const PAUSE_AT = 6;

export function currentTrial(held: Subscription | null | undefined, trial: Trial | null, day: number | null, now: number) {
  if (
    held?.kind !== 'subscription' || held.periodType !== 'trial' || trial == null ||
    !trial.productId || trial.productId !== held.productId || trial.expiresAt !== held.expiresAt ||
    !Number.isFinite(trial.startedAt) || !Number.isFinite(trial.expiresAt) ||
    !(trial.startedAt <= now && now < trial.expiresAt) || day == null || !Number.isInteger(day) || day < 1
  ) return null;

  const renewal: Renewal = held.familyShared ? 'family' : !held.willRenew ? 'off' : trial.willRenew ? 'on' : 'unknown';
  return { ...trial, day, renewal, week: trial.expiresAt - trial.startedAt === 7 * DAY_MS };
}

function calendarDays(readings: readonly Reading[]) {
  const midnight = (at: number) => new Date(at).setHours(0, 0, 0, 0);
  return readings.map(({ at }) => Math.round((midnight(at) - midnight(readings[0].at)) / DAY_MS));
}

function rising(readings: readonly Reading[]) {
  const last = readings.at(-1);
  const prior = readings.at(-2);
  if (last == null || prior == null) return false;
  if (last.score > prior.score || last.score > readings[0].score) return true;
  const days = calendarDays(readings);
  const sum = days.reduce((total, day) => total + day, 0);
  return readings.reduce((total, reading, i) => total + (days[i] * days.length - sum) * reading.score, 0) > 0;
}

export function recapOf(
  trial: Trial,
  now: number,
  entries: readonly PainEntry[],
  sessions: readonly Session[],
  gentle: boolean,
  isFirstStepTime: (at: number) => boolean,
) {
  const inside = (at: number) => at >= trial.startedAt && at <= now && at < trial.expiresAt;
  let pause = gentle;
  const mornings = new Map<number, Reading>();
  for (const { at, score, kind, question } of entries) {
    if (!inside(at) || !Number.isInteger(score) || score < 0 || score > 10) continue;
    if (score >= PAUSE_AT) pause = true;
    if (kind === 'flare' || !(question == null ? isFirstStepTime(at) : question === 'firstSteps')) continue;
    const morning = new Date(at).setHours(0, 0, 0, 0);
    if ((mornings.get(morning)?.at ?? -1) <= at) mornings.set(morning, { at, score });
  }
  const readings = [...mornings.values()].sort((a, b) => a.at - b.at);

  const counted = new Set<string>();
  let minutes = 0;
  for (const session of sessions) {
    if (!inside(session.completedAt)) continue;
    if (session.inSessionPain != null && session.inSessionPain >= PAUSE_AT) pause = true;
    if (session.source === 'test' || counted.has(session.id) || !session.exercises.some((move) => move.status === 'done')) continue;
    if (!Number.isFinite(session.minutes) || session.minutes <= 0) continue;
    const start = session.startedAt ?? session.completedAt - session.minutes * 60_000;
    if (!inside(start) || start > session.completedAt) continue;
    counted.add(session.id);
    minutes += session.minutes;
  }
  return { readings, sessions: counted.size, minutes, pause: pause || rising(readings) };
}

export function recapSummary(t: Translate, count: number, mornings: number) {
  const sessions = t('pages.plan.sessionCount', { count });
  return mornings === 0 ? sessions : t('trialRecap.summary', {
    sessions, mornings: t('trialRecap.countMornings', { count: mornings }),
  });
}

export function chartPoints(readings: readonly Reading[]) {
  const days = calendarDays(readings);
  const span = days.at(-1) ?? 0;
  return readings.map(({ score }, i) => ({
    x: span === 0 ? 50 : days[i] * 100 / span,
    y: 100 - score * 10,
    connected: i > 0 && days[i] === days[i - 1] + 1,
  }));
}
