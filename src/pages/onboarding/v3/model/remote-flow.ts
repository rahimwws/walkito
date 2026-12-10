/**
 * The v3 onboarding as Shotik Flow sees it: the step table's rows, in order,
 * as flow steps, the paywall after the last of them, and the offering it
 * opens on. These defaults are today's flow exactly, so with no remote
 * config (offline, not loaded, nothing changed) `useFlow(V3_FLOW_DEFAULTS)`
 * gives back `V3_STEPS` as it is written.
 *
 * A step's copy and pictures stay with its component (`ui/steps/<key>-step`,
 * translated through `useT`), so the defaults carry ids only; what the remote
 * config can move is the order, whether a screen is shown, and where the
 * paywall comes.
 *
 * No React Native import: the tests load this file under bun.
 */
import { OFFERINGS } from '@/entities/purchase/model/purchase';
import type { Flow, FlowDefaults } from '@/shotik/switch';

import { V3_STEPS, type V3Step } from './steps';

const PREFIX = 'onboarding#';

/** A row's id in Shotik Flow. */
export const flowIdOf = (step: Pick<V3Step, 'key'>): string => PREFIX + step.key;

/** Today's paywall placement: after the plan reveal, the flow's last screen. */
export const V3_PAYWALL_AFTER = flowIdOf(V3_STEPS[V3_STEPS.length - 1]);

/** Today's onboarding paywall offering (the one the flow fetches ahead of it). */
export const V3_PAYWALL_OFFERING: string = OFFERINGS.trial;

export const V3_FLOW_DEFAULTS: FlowDefaults = {
  steps: V3_STEPS.map((step) => ({ id: flowIdOf(step) })),
  paywallAfter: V3_PAYWALL_AFTER,
  offering: V3_PAYWALL_OFFERING,
};

export type V3RemoteFlow = {
  /** The rows to walk, in order: `V3_STEPS` itself when nothing was changed. */
  steps: readonly V3Step[];
  /** The row the paywall follows: the flow ends there. */
  paywallAfter: V3Step['key'];
};

/**
 * The flow back onto the table. Ids the table does not have are dropped; a
 * flow with nothing left (every screen hidden) is today's, rather than an
 * onboarding with no screens. Unchanged, it is `V3_STEPS` itself, the same
 * array, so nothing downstream sees a difference.
 */
export function v3StepsOf(flow: Flow): V3RemoteFlow {
  const byId = new Map(V3_STEPS.map((step) => [flowIdOf(step), step]));
  const picked = flow.steps.map((step) => byId.get(step.id)).filter((step): step is V3Step => step != null);
  const same = picked.length === V3_STEPS.length && picked.every((step, i) => step === V3_STEPS[i]);
  const steps = picked.length === 0 || same ? V3_STEPS : picked;
  const after = flow.paywallAfter == null ? undefined : byId.get(flow.paywallAfter);
  const paywallAfter = after != null && steps.includes(after) ? after.key : steps[steps.length - 1].key;
  return { steps, paywallAfter };
}
