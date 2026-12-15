import type { Language, Translate } from '@/shared/lib/i18n';

import { allLogs, checkInOn, currentDay, dateKeyForDay, firstStepOn, fromDateKey, programState, toDateKey } from './state';

type IntakeMorning = { completedAt: number; morningPain?: number | null; pain: readonly string[] };
type Morning = { day: number; value: number };

export function intakeScore(intake: IntakeMorning | null, start: string, corrected: number | null): number | null {
  if (intake?.morningPain == null || !intake.pain.length || intake.pain.includes('none')) return null;
  if (toDateKey(new Date(intake.completedAt)) !== start) return null;
  const score = corrected ?? intake.morningPain;
  return Number.isInteger(score) && score >= 0 && score <= 10 ? score : null;
}

function mean(readings: readonly Morning[]): number | null {
  return readings.length === 0 ? null : readings.reduce((sum, entry) => sum + entry.value, 0) / readings.length;
}

export function morningHistory(intake: IntakeMorning | null, now: number = Date.now()) {
  const day = currentDay(now);
  const baseline = day < 1 ? null : intakeScore(intake, programState().startDate, checkInOn(1)?.score ?? null);
  const readings: Morning[] = [];
  const days = new Set(Object.keys(allLogs()).map(Number));
  if (baseline != null) days.add(1);
  for (const n of [...days].sort((a, b) => a - b)) {
    if (n < 1 || n > day) continue;
    const value = firstStepOn(n) ?? (n === 1 ? baseline : null);
    if (value != null) readings.push({ day: n, value });
  }
  const latest = readings.at(-1);
  const today = latest?.day === day ? latest.value : null;
  const yesterday = readings.find((entry) => entry.day === day - 1)?.value ?? null;
  const checkins = baseline == null ? readings : readings.slice(1);
  const three = checkins.length >= 3 ? checkins.slice(-3) : [];
  const lastWeek = readings.filter((entry) => entry.day > day - 7);
  const week = Array.from({ length: 7 }, (_, i) => lastWeek.find((entry) => entry.day === day - 6 + i)?.value ?? null);
  const previous = readings.filter((entry) => entry.day > day - 14 && entry.day <= day - 7);
  const weekMean = mean(lastWeek);
  const previousMean = mean(previous);
  const personalBest = today != null && readings.length > 1 && readings.slice(0, -1).every((entry) => entry.value > today);
  const weekLower = lastWeek.length >= 3 && previous.length >= 3 && weekMean != null && previousMean != null && previousMean - weekMean >= 1;
  return {
    day,
    baseline,
    readings,
    first: readings[0] ?? null,
    today,
    yesterday,
    week,
    weekMean,
    weekCount: lastWeek.length,
    previousMean,
    previousCount: previous.length,
    total: checkins.length,
    three,
    threeMean: mean(three),
    milestone: personalBest ? today === 0 ? 'firstZero' : 'lowest' : weekLower ? 'weekLower' : null,
  } as const;
}

export type MorningHistory = ReturnType<typeof morningHistory>;

export function morningCopy(history: MorningHistory, language: Language, t: Translate) {
  const { today, yesterday, first, day, three, threeMean, milestone, weekMean, previousMean, weekCount, previousCount } = history;
  const number = new Intl.NumberFormat(language, { maximumFractionDigits: 1 });
  const year = dateKeyForDay(day).slice(0, 4);
  const date = (n: number) => {
    const key = dateKeyForDay(n);
    return new Intl.DateTimeFormat(language, {
      day: 'numeric', month: 'short', year: key.startsWith(year) ? undefined : 'numeric',
    }).format(fromDateKey(key)).replace(/\s/g, '\u00a0');
  };
  const result = today == null ? null : yesterday == null
    ? t('morningCare.today', { value: today })
    : t('home.today.score.yesterday', { from: yesterday, to: today });
  const start = first != null && first.day < day - 1
    ? t('dawnProgress.baseline.body', { date: date(first.day), value: number.format(first.value) })
    : null;
  const comparison = threeMean == null ? null : t('morningCare.three', {
    first: date(three[0].day), a: three[0].value,
    second: date(three[1].day), b: three[1].value,
    last: date(three[2].day), c: three[2].value,
    average: number.format(threeMean),
  });
  const highlight = milestone === 'firstZero' ? t('morningCare.firstZero')
    : milestone === 'lowest' ? t('morningCare.lowest')
    : milestone === 'weekLower' && weekMean != null && previousMean != null
      ? t('morningCare.weekLower', {
          before: number.format(previousMean), after: number.format(weekMean), earlier: previousCount, recent: weekCount,
        })
      : null;
  return { result, start, comparison, highlight };
}
