/**
 * The v3 onboarding as Shotik Flow defaults: today's screens, in today's
 * order, all shown, with the paywall after the last one (the root's guard
 * puts it in the onboarding's place at the end) and the trial offering the
 * onboarding asks the store for early. With no remote config, `useFlow`
 * gives these back as they are, so the flow is exactly the step table.
 *
 * Copy and pictures stay with each screen (`ui/steps`), translated there;
 * the defaults carry the screens by key.
 *
 * No React Native import: loaded by the tests under bun.
 */
import type { Flow, FlowDefaults } from '../../../../shotik/switch';

import { V3_STEPS, type V3Step } from './steps';

/** `OFFERINGS.trial` (`@/entities/purchase`), the offering prefetched today. */
export const V3_DEFAULT_OFFERING = 'trial';

export const V3_FLOW_DEFAULTS: FlowDefaults = {
  steps: V3_STEPS.map((step) => ({ id: step.key })),
  paywallAfter: V3_STEPS[V3_STEPS.length - 1].key,
  offering: V3_DEFAULT_OFFERING,
};

/**
 * The step table as the flow orders and shows it: the rows of the flow's
 * steps, in its order. A step id the table does not have is dropped, and an
 * empty flow (everything hidden) falls back to the whole table so there is
 * always a screen to draw.
 */
export function stepsOfFlow(flow: Flow): readonly V3Step[] {
  const rows = flow.steps.flatMap((shown) => V3_STEPS.filter((step) => step.key === shown.id));
  return rows.length > 0 ? rows : V3_STEPS;
}
