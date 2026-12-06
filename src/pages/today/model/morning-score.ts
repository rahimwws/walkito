import { FIRST_WEEK_DAYS, checkInBefore, checkInOn, currentDay, firstCheckIn, sessions } from '@/entities/program';

/**
 * The morning score: from the day after Day 1, one tap — "How were your first
 * steps today?", 0 to 10 — until it is answered, in the morning and the
 * afternoon. It is the same check-in as the four words (`logPain`, the store
 * the onboarding's morning number went to), asked as a number for the first
 * week so the first day and today can stand side by side.
 */

/** From this hour the question is the four words of the evening check-in. */
export const SCORE_UNTIL_HOUR = 18;

/** A score this far above the one before it makes tomorrow lighter. */
export const WORSE_BY = 2;

export const SCORES: readonly number[] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

/** Whether `day` is one the score is asked on: after Day 1, within the first
 * week, with the first session behind her. */
export function scoreDay(day: number, sessionCount: number): boolean {
  return day >= 2 && day <= FIRST_WEEK_DAYS && sessionCount > 0;
}

/** Whether the row is due: a score day, unanswered, before the evening. */
export function morningScoreDue(now: number = Date.now()): boolean {
  const day = currentDay(now);
  if (!scoreDay(day, sessions().length)) return false;
  return new Date(now).getHours() < SCORE_UNTIL_HOUR && checkInOn(day) == null;
}

export type ScoreComparison = {
  /** The programme day of the first score on file, and the score. */
  first: { day: number; score: number };
  today: number;
  /** Today's score is at least `WORSE_BY` above the one before it. */
  worse: boolean;
};

/** "Day 1: 6 → today: 5", from what is on file; null with nothing to set it beside. */
export function compareToFirst(day: number): ScoreComparison | null {
  const today = checkInOn(day);
  const first = firstCheckIn();
  if (today == null || first == null || first.day >= day) return null;
  const before = checkInBefore(day);
  return { first, today: today.score, worse: before != null && today.score - before.score >= WORSE_BY };
}
