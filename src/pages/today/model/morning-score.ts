import {
  FIRST_WEEK_DAYS,
  checkInBefore,
  checkInOn,
  currentDay,
  lightenNextSession,
  logPain,
  sessions,
  settleOffset,
} from '@/entities/program';
import { track } from '@/shared/lib/analytics';

/** From this hour the question is the four words of the evening check-in. */
export const SCORE_UNTIL_HOUR = 18;

/** A score this far above the one before it makes tomorrow lighter. */
export const WORSE_BY = 2;

export const SCORES: readonly number[] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export function scoreDay(day: number, sessionCount: number): boolean {
  return day >= 2 && day <= FIRST_WEEK_DAYS && sessionCount > 0;
}

export function morningScoreDue(now: number = Date.now()): boolean {
  const day = currentDay(now);
  return day >= 1 && new Date(now).getHours() < SCORE_UNTIL_HOUR && checkInOn(day) == null;
}

export function firstWeekStepDown(day: number, score: number): boolean {
  const previous = checkInBefore(day);
  return previous != null && score - previous.score >= WORSE_BY && scoreDay(day, sessions().length);
}

export function saveMorningScore(day: number, score: number, editing: boolean, now: number = Date.now()): boolean {
  if (day < 1 || currentDay(now) !== day || !SCORES.includes(score)) return false;
  const answer = checkInOn(day);
  if (answer != null && !editing) return false;
  logPain(day, score, answer?.zones, now, 'firstSteps');
  settleOffset(day);
  if (firstWeekStepDown(day, score)) lightenNextSession();
  if (!editing) track('morning_score_logged', { day });
  return true;
}
