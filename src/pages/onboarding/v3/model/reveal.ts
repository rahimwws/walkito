/**
 * What the plan reveal says (spec C25): the plan's name, the three figures
 * and the date of the re-test. Pure, and tested.
 */
import type { PlanKind } from '@/entities/profile/model/story';

import { daysPerWeekOf, sessionMinutesOf } from '../../model/intake';

import { outcomeOf } from './outcome';
import type { V3Answers } from './steps';

/**
 * Days from today to the first re-test: the first tests are on programme
 * day 5, the first that can show a change a fortnight later. The same number
 * as the paywall's `progress_check_date`.
 */
export const FIRST_RETEST_DAYS = 4 + 14;

const DAY_MS = 86_400_000;

/** The day of the re-test, as a moment: `now` plus eighteen days. */
export function retestAt(now: number): number {
  return now + FIRST_RETEST_DAYS * DAY_MS;
}

/** `17 December`, as the language writes a day and a month. */
export function dayLabel(at: number, language: string): string {
  return new Intl.DateTimeFormat(language, { day: 'numeric', month: 'long' }).format(new Date(at));
}

export const PLAN_NAME_KEYS = { desk: 'story.plan.desk', feet: 'story.plan.feet', runner: 'story.plan.runner' } as const satisfies Record<PlanKind, string>;

export type V3Reveal = {
  kind: PlanKind;
  weeks: number;
  minutes: number;
  days: number;
};

/** The plan she is shown: the kind from who she is, the length the plan really has, her own minutes and days. */
export function revealOf(answers: V3Answers): V3Reveal {
  const { story, plan } = outcomeOf(answers);
  return {
    kind: story.kind,
    weeks: Math.round(plan.planLength / 7),
    minutes: sessionMinutesOf(answers) ?? 5,
    days: daysPerWeekOf(answers) ?? 5,
  };
}
