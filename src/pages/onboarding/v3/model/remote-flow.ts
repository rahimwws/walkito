/**
 * The v3 onboarding as Shotik Flow sees it: the defaults handed to
 * `useFlow`, and the step table rebuilt from what it answers.
 *
 * The defaults are today's flow exactly: every row of `V3_STEPS`, in the
 * table's order, all visible, and the paywall after the last one (the
 * paywall takes the onboarding's place once it finishes). With the config
 * unavailable `useFlow(V3_FLOW_DEFAULTS)` gives these back unchanged, so
 * `stepsOfFlow` returns `V3_STEPS` itself.
 *
 * The copy is not in the defaults: every screen's words come from the
 * translations (seven languages, several per screen by answer), and the
 * screens draw no bundled image a flow could choose between.
 *
 * No React Native import: the tests load this file under bun.
 */
import type { Flow, FlowDefaults } from '@/shotik/switch';

import { V3_STEPS, type V3Step } from './steps';

/** A step's id in Shotik: the screen and the row's key. */
export const flowIdOf = (key: string): string => `onboarding#${key}`;

/** The offering the onboarding readies for the paywall: `OFFERINGS.trial`. */
export const V3_PAYWALL_OFFERING = 'trial';

export const V3_FLOW_DEFAULTS: FlowDefaults = {
  steps: V3_STEPS.map((step) => ({ id: flowIdOf(step.key) })),
  paywallAfter: flowIdOf(V3_STEPS[V3_STEPS.length - 1].key),
  offering: V3_PAYWALL_OFFERING,
};

/**
 * The step table a flow describes: its steps, in its order, up to and
 * including the one the paywall follows (the onboarding ends there and the
 * paywall takes its place). An id the table does not have is passed over;
 * nothing left gives today's table.
 */
export function stepsOfFlow(flow: Flow): readonly V3Step[] {
  const byId = new Map(V3_STEPS.map((step) => [flowIdOf(step.key), step]));
  const steps: V3Step[] = [];
  for (const { id } of flow.steps) {
    const step = byId.get(id);
    if (step == null || steps.includes(step)) continue;
    steps.push(step);
    if (id === flow.paywallAfter) break;
  }
  if (steps.length === 0) return V3_STEPS;
  const same = steps.length === V3_STEPS.length && steps.every((step, i) => step === V3_STEPS[i]);
  return same ? V3_STEPS : steps;
}
