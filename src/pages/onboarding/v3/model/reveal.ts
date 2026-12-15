/**
 * What the plan reveal says (spec C25): the plan's name, the three figures
 * and the date of the re-test. Pure, and tested.
 */
import type { PlanKind } from '@/entities/profile/model/story';

import { daysPerWeekOf, sessionMinutesOf } from '../../model/intake';

import { outcomeOf } from './outcome';
import type { V3Answers } from './steps';

export { FIRST_RETEST_DAYS, dayLabel, retestAt } from '@/shared/lib/plan-checks';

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
