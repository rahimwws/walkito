/**
 * The v3 onboarding as Shotik Flow sees it: today's screens, in today's
 * order, every one shown, and the paywall after the last of them (the end of
 * the flow flips the root's guard and the paywall takes the screen's place).
 *
 * These are the defaults `useFlow` is given, so with no config (offline, or
 * nothing changed in Shotik) the flow is exactly the step table.
 *
 * Copy and images are not listed: each screen draws its own, translated, from
 * its component (`ui/steps/<key>-step.tsx`), and none is chosen by the table.
 *
 * No React Native import: the tests load this file under bun.
 */
import type { Flow, FlowDefaults } from '@/shotik/switch';

import { V3_STEPS, type V3Step } from './steps';

/** A screen's id in Shotik Flow. */
export const flowIdOf = (key: string): string => `onboarding#${key}`;

/** The last screen before the paywall today. */
export const V3_PAYWALL_AFTER = flowIdOf(V3_STEPS[V3_STEPS.length - 1].key);

export function v3FlowDefaults(offering: string): FlowDefaults {
  return {
    steps: V3_STEPS.map((step) => ({ id: flowIdOf(step.key) })),
    paywallAfter: V3_PAYWALL_AFTER,
    offering,
  };
}

/**
 * The rows of the step table the flow asks for, in its order, up to and
 * including the screen the paywall follows (the flow ends there, and the
 * paywall comes next). Ids the table does not have are passed over; a flow
 * with none left is the table as written.
 */
export function stepsOfFlow(flow: Flow): readonly V3Step[] {
  const byId = new Map(V3_STEPS.map((step) => [flowIdOf(step.key), step]));
  const listed = flow.steps.flatMap((step) => {
    const row = byId.get(step.id);
    return row == null ? [] : [row];
  });
  const end = flow.paywallAfter == null ? -1 : listed.findIndex((step) => flowIdOf(step.key) === flow.paywallAfter);
  const steps = end >= 0 ? listed.slice(0, end + 1) : listed;
  return steps.length > 0 ? steps : V3_STEPS;
}
