/**
 * The v3 onboarding as Shotik Flow sees it: today's step table, in today's
 * order, every step shown, the paywall after the last screen (`finishOnboardingV3`
 * puts it in the onboarding's place), and the `trial` offering the flow asks
 * the store for early.
 *
 * These are the defaults: with no config (offline, not configured, nothing
 * set in Shotik) `useFlow(V3_FLOW_DEFAULTS)` hands back exactly this, and the
 * table the engine runs is `V3_STEPS` as written.
 *
 * No React Native import: the tests load this file under bun.
 */
import { OFFERINGS } from '@/entities/purchase/model/purchase';
import type { Flow, FlowDefaults } from '@/shotik/switch';

import { V3_STEPS, type V3Step } from './steps';

export const V3_FLOW_DEFAULTS: FlowDefaults = {
  steps: V3_STEPS.map((step) => ({ id: step.key })),
  paywallAfter: V3_STEPS[V3_STEPS.length - 1].key,
  offering: OFFERINGS.trial,
};

/** The step table the engine runs for a flow: the rows of `V3_STEPS` the flow
 * shows, in the flow's order. A step id this table does not have is passed
 * over, and a flow that would show nothing runs today's table. */
export function stepsOfFlow(flow: Flow): readonly V3Step[] {
  const steps = flow.steps.flatMap(({ id }) => V3_STEPS.filter((step) => step.key === id));
  return steps.length > 0 ? steps : V3_STEPS;
}

/** Whether the paywall comes once this step is passed: on the flow's
 * `paywallAfter` step, or on any step after it (one skipped for this person). */
export function paywallReached(steps: readonly V3Step[], index: number, paywallAfter: string | undefined): boolean {
  if (paywallAfter == null) return false;
  const at = steps.findIndex((step) => step.key === paywallAfter);
  return at >= 0 && index >= at;
}
