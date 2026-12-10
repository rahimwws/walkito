/**
 * The v3 onboarding as a Shotik Flow: the step table's defaults, and the table
 * the engine walks, rebuilt from the flow Shotik answers with.
 *
 * The defaults are today's app exactly: every row of `V3_STEPS`, in order and
 * visible, and the paywall after the last one (the end of the onboarding is
 * where the root's guard puts the paywall). The copy and the pictures are
 * drawn by each screen in the person's language (`ui/steps`), so no title,
 * body, cta or image is given here: with none given, Shotik has nothing to
 * replace and every screen reads exactly as before.
 *
 * Pure, with no React Native import: the tests load it under bun.
 */
import type { Flow, FlowDefaults } from '@/shotik/switch';

import { V3_STEPS, type V3Step } from './steps';

/** A step's id in Shotik: the screen name, `onboarding#<key>`. */
export const flowIdOf = (key: string): string => `onboarding#${key}`;

/** Today's onboarding, as Shotik Flow defaults. `offering` is the one the onboarding's paywall sells. */
export function v3FlowDefaults(offering: string): FlowDefaults {
  return {
    steps: V3_STEPS.map((step) => ({ id: flowIdOf(step.key) })),
    paywallAfter: flowIdOf(V3_STEPS[V3_STEPS.length - 1].key),
    offering,
  };
}

/**
 * The table the engine walks: the flow's steps, in the flow's order, up to
 * and including the one the paywall follows (the onboarding ends there, and
 * the paywall takes its place). An id this table does not know is passed
 * over; a flow with nothing known in it is today's table.
 */
export function v3StepsOf(flow: Flow): readonly V3Step[] {
  const byId = new Map(V3_STEPS.map((step) => [flowIdOf(step.key), step] as const));
  const rows = flow.steps.flatMap((step) => {
    const row = byId.get(step.id);
    return row == null ? [] : [row];
  });
  if (rows.length === 0) return V3_STEPS;
  const end = flow.paywallAfter == null ? -1 : rows.findIndex((row) => flowIdOf(row.key) === flow.paywallAfter);
  return end >= 0 ? rows.slice(0, end + 1) : rows;
}

/** Whether two tables are the same screens in the same order. */
export function sameSteps(a: readonly V3Step[], b: readonly V3Step[]): boolean {
  return a.length === b.length && a.every((step, i) => step === b[i]);
}
