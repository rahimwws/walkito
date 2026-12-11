/**
 * The v3 onboarding as Shotik Flow defaults: today's steps, in today's order,
 * all shown, the paywall after the last one (the root's guard puts it in the
 * onboarding's place once the flow finishes) and today's offering, the one
 * the onboarding asks the store for ahead of the paywall.
 *
 * Copy and images stay with each step's component (they are translated and
 * bundled there), so the defaults carry ids only: with no config, or config
 * that changes nothing, the flow is exactly the table.
 *
 * No React Native import: loaded by the tests under bun.
 */
import { OFFERINGS } from '@/entities/purchase/model/purchase';
import type { Flow, FlowDefaults } from '@/shotik/switch';

import { V3_STEPS, type V3Step } from './steps';

export const V3_PAYWALL_AFTER = V3_STEPS[V3_STEPS.length - 1].key;
export const V3_OFFERING: string = OFFERINGS.trial;

export const V3_FLOW_DEFAULTS: FlowDefaults = {
  steps: V3_STEPS.map((step) => ({ id: step.key })),
  paywallAfter: V3_PAYWALL_AFTER,
  offering: V3_OFFERING,
};

/** The table's rows for a flow, in its order, the hidden ones left out. Never empty. */
export function stepsOfFlow(flow: Flow): readonly V3Step[] {
  const rows = flow.steps.map(({ id }) => V3_STEPS.find((step) => step.key === id)).filter((step): step is V3Step => step != null);
  return rows.length > 0 ? rows : V3_STEPS;
}
