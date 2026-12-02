/**
 * Days a week and minutes a day, and what they add up to. Pure, and tested.
 *
 * The values are the classic flow's (`planSettingsFrom` reads them); only the
 * words differ.
 */
import type { V3Answers } from './steps';

export const RHYTHM_DAYS = { days3: 3, days5: 5, days7: 7 } as const;
export const RHYTHM_MINUTES = { min3: 3, min5: 5, min10: 10 } as const;

export type RhythmDays = keyof typeof RHYTHM_DAYS;
export type RhythmMinutes = keyof typeof RHYTHM_MINUTES;

/** What the flow starts from, and what is marked "Recommended". */
export const RECOMMENDED_DAYS: RhythmDays = 'days5';
export const RECOMMENDED_MINUTES: RhythmMinutes = 'min5';

const first = (answer: unknown): string | undefined => (Array.isArray(answer) ? answer[0] : typeof answer === 'string' ? answer : undefined);

export function daysOf(answers: V3Answers): RhythmDays {
  const value = first(answers.planDays);
  return value != null && value in RHYTHM_DAYS ? (value as RhythmDays) : RECOMMENDED_DAYS;
}

export function minutesOf(answers: V3Answers): RhythmMinutes {
  const value = first(answers.planMinutes);
  return value != null && value in RHYTHM_MINUTES ? (value as RhythmMinutes) : RECOMMENDED_MINUTES;
}

/** Minutes a week: 9, 15, 21, 25, 30, 35, 50 or 70. */
export function weeklyMinutes(days: RhythmDays, minutes: RhythmMinutes): number {
  return RHYTHM_DAYS[days] * RHYTHM_MINUTES[minutes];
}
