import { createElement, type ReactElement } from 'react';

import { shotik } from './analytics';

/**
 * The onboarding as Shotik sees it: the v3 steps in order, then the two
 * paywalls. The ids are analytics identifiers, like the onboarding's step
 * keys: renaming one splits Shotik's funnel at the day it shipped.
 */
const FLOW = 'onboarding';
const ONBOARDING = [
  'welcome',
  'pain',
  'side',
  'morningpain',
  'starting-point',
  'duration',
  'safety',
  'tried',
  'proof-research',
  'goals',
  'role',
  'day',
  'runner',
  'hands-on',
  'toe',
  'bunion',
  'first-move',
  'reward',
  'name',
  'wake',
  'notify',
  'plandays',
  'equipment',
  'source',
  'building',
  'plan-reveal',
] as const;
const PAYWALLS = { offer: '/offer', expired: '/expired' } as const;

export type FlowStepId = (typeof ONBOARDING)[number] | keyof typeof PAYWALLS;

const STEPS = [
  ...ONBOARDING.map((id) => ({ id, kind: 'onboarding' as const, route: '/onboarding' })),
  ...Object.entries(PAYWALLS).map(([id, route]) => ({ id, kind: 'paywall' as const, route })),
];

/** A v3 step key as Shotik's flow names it (`morningPain` → `morningpain`). */
export function flowStepId(key: string): FlowStepId | null {
  const id = key.toLowerCase();
  return STEPS.some((step) => step.id === id) ? (id as FlowStepId) : null;
}

function Reporter({ step, useFlowStep }: { step: FlowStepId; useFlowStep: (id: string) => unknown }): null {
  useFlowStep(step);
  return null;
}

/**
 * Tells Shotik which step of the flow is on screen. It draws nothing: the
 * provider holds only this reporter, never the screen, so the screen cannot
 * wait on it or change because of it. Nothing at all without a Shotik key.
 */
export function FlowStepView({ step }: { step: FlowStepId | null }): ReactElement | null {
  const sdk = shotik();
  if (sdk == null || step == null) return null;
  return createElement(
    sdk.ShotikFlowProvider,
    { flow: FLOW, steps: STEPS, paywallAfter: 'plan-reveal', maxWaitMs: 0 },
    createElement(Reporter, { step, useFlowStep: sdk.useFlowStep }),
  );
}
