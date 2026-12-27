/**
 * The first week's pushes: one a day for the seven days after the first one,
 * each with a reason of its own, laid for everybody with a plan.
 *
 * Pure. The facts about each day arrive as arguments (`signals.ts` reads them
 * off the plan), so the rules can be tested without the program behind them.
 *
 * What it does *not* do is run through the ladder's caps. The ladder shrinks a
 * week to two pushes once three have gone unopened, and projects that backoff
 * across the whole window, so a person who never reopens the app was getting a
 * week that ran dry by Day 5. For these days nothing is projected: the backoff
 * only ever counts days that were really missed, and not in the first week.
 *
 * "Day 1" is the day the plan started. The first push is for the morning
 * after it (`dayIndex` 1, Day 2) and the last for Day 8, the day a free week
 * turns into a charge.
 */

import { QUIET_FROM_MINUTES } from './limits';

/** The last day of the week the plan is in its first: today must be on or
 * before it for these pushes to be laid at all. */
export const TRIAL_WEEK_DAYS = 7;
/** The last day a trial push is laid for. */
export const LAST_TRIAL_PUSH_DAY = TRIAL_WEEK_DAYS + 1;

/** Duolingo's rule: the push comes this long after the last session, so it
 * lands when she was last free. */
export const AFTER_SESSION_MINUTES = 23.5 * 60;
/** The earliest and latest a trial push lands. */
export const EARLIEST_MINUTES = 7 * 60;
export const LATEST_MINUTES = QUIET_FROM_MINUTES;
/** Where a push that would land in the evening quiet goes instead. */
export const EVENING_FALLBACK_MINUTES = 19 * 60;
/** The days (counted from the day after Day 1) that follow the last session. */
export const ANCHORED_THROUGH = 3;

export type TrialReason =
  | 'ready'
  | 'note'
  | 'new'
  | 'check'
  | 'checkToday'
  | 'score'
  | 'progress'
  | 'weekIn'
  | 'rest'
  | 'plain';

export type TrialDayFacts = {
  /** The plan's day number: Day 1 is the first. */
  dayNumber: number;
  /** `YYYY-MM-DD`, local. */
  dateKey: string;
  /** What the plan has on that day. */
  type: 'session' | 'rest' | 'test';
  minutes: number;
  /** The day's first move, by name. Null when there is none to name. */
  moveName: string | null;
  /** A move on that day she has not done yet, by name. */
  newMove: string | null;
  newMoveId?: string;
  /** Days from this one to the first Foot Check (0 on the day itself), or
   * null when none is planned. */
  checkInDays: number | null;
};

export type TrialContext = {
  /** Wake time plus the quarter hour, minutes past midnight. */
  wakeAt: number;
  /** When she last finished a session, ms since the epoch. */
  lastSessionAt: number | null;
  /** When that session began. */
  lastSessionStartedAt: number | null;
  /** The time she set by hand in Settings, which beats every rule here. */
  override: number | null;
  /** Sessions she has done in all. */
  sessionsDone: number;
};

export type TrialPush = {
  dayNumber: number;
  /** Days after Day 1: 1 for Day 2. The `day_index` the event carries. */
  dayIndex: number;
  dateKey: string;
  reason: TrialReason;
  /** Minutes past midnight. */
  at: number;
  facts: TrialDayFacts;
};

/** The day numbers that get a push, given what day it is: none after the
 * first week, else tomorrow through the day a week out (never past Day 8). */
export function trialPushDays(today: number): number[] {
  if (!(today >= 1) || today > TRIAL_WEEK_DAYS) return [];
  const days: number[] = [];
  for (let day = today + 1; day <= Math.min(today + 7, LAST_TRIAL_PUSH_DAY); day += 1) days.push(day);
  return days;
}

function minuteOf(at: number): number {
  const date = new Date(at);
  return date.getHours() * 60 + date.getMinutes();
}

/** A time that lands in the night or the small hours goes to the morning (her
 * wake time) or the early evening; anything between is left alone. */
export function clampMinutes(minutes: number, wakeAt: number): number {
  if (minutes < EARLIEST_MINUTES) return Math.min(Math.max(wakeAt, EARLIEST_MINUTES), LATEST_MINUTES);
  if (minutes > LATEST_MINUTES) return EVENING_FALLBACK_MINUTES;
  return minutes;
}

/**
 * When the push for a day lands.
 *
 * The first three days at 23.5 hours after the last finished session; later
 * days at the time of that session; with none on record, her wake time plus
 * the quarter hour. The morning score asks about the morning, so it keeps to
 * her wake time whatever she did yesterday.
 */
export function trialMinute(dayIndex: number, reason: TrialReason, ctx: TrialContext): number {
  if (ctx.override != null) return Math.min(Math.max(Math.round(ctx.override), 0), LATEST_MINUTES - 1);
  const wake = Math.min(ctx.wakeAt, LATEST_MINUTES - 1);
  if (reason === 'score') return wake;
  if (ctx.lastSessionAt == null) return wake;
  if (dayIndex <= ANCHORED_THROUGH) {
    return clampMinutes(minuteOf(ctx.lastSessionAt + AFTER_SESSION_MINUTES * 60_000), wake);
  }
  return clampMinutes(minuteOf(ctx.lastSessionStartedAt ?? ctx.lastSessionAt), wake);
}

/** What each day would like to say, best first. The first the day can say and
 * nobody has said yet is the one; `rest` and `plain` are the day's last
 * resorts and may repeat. */
const PREFERENCES: Readonly<Record<number, readonly TrialReason[]>> = {
  2: ['ready', 'rest', 'plain'],
  3: ['note'],
  4: ['new', 'ready', 'progress', 'rest', 'plain'],
  5: ['check', 'ready', 'new', 'progress', 'rest', 'plain'],
  6: ['score', 'progress', 'ready', 'rest', 'plain'],
  7: ['progress', 'ready', 'new', 'check', 'rest', 'plain'],
  8: ['weekIn', 'ready', 'rest', 'plain'],
};

function canSay(reason: TrialReason, day: TrialDayFacts, ctx: TrialContext): boolean {
  const session = day.type === 'session';
  switch (reason) {
    case 'ready':
    case 'weekIn':
      return session && day.moveName != null;
    case 'rest':
      return day.type === 'rest';
    case 'new':
      return session && day.newMove != null;
    case 'check':
      return day.type !== 'test' && day.checkInDays != null && day.checkInDays >= 1;
    case 'checkToday':
      return day.type === 'test';
    case 'progress':
      return ctx.sessionsDone > 0;
    case 'note':
    case 'score':
    case 'plain':
      return true;
  }
}

/**
 * The week's pushes: one for each of `days`, none of them the same reason.
 *
 * A test day always says so (`checkToday`), whatever else it would have said.
 * A day that cannot say any of its preferences falls to `plain`.
 */
export function planTrialWeek(days: readonly TrialDayFacts[], ctx: TrialContext): TrialPush[] {
  const used = new Set<TrialReason>();
  const out: TrialPush[] = [];
  for (const day of [...days].sort((a, b) => a.dayNumber - b.dayNumber)) {
    const wanted: readonly TrialReason[] =
      day.type === 'test' ? ['checkToday'] : (PREFERENCES[day.dayNumber] ?? ['ready', 'plain']);
    const reason =
      wanted.find((candidate) => (candidate === 'plain' || candidate === 'rest' || !used.has(candidate)) && canSay(candidate, day, ctx)) ??
      'plain';
    used.add(reason);
    const dayIndex = day.dayNumber - 1;
    out.push({
      dayNumber: day.dayNumber,
      dayIndex,
      dateKey: day.dateKey,
      reason,
      at: trialMinute(dayIndex, reason, ctx),
      facts: day,
    });
  }
  return out;
}
