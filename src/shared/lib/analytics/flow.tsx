import { createElement, type ReactNode } from 'react';

type Kit = Pick<typeof import('@shotik/react-native'), 'ShotikFlowProvider' | 'useFlowStep'>;
let kit: Kit | null | undefined;

/** Shotik's flow kit, or null (no key, under bun, or a failed require). */
function flowKit(): Kit | null {
  if (kit !== undefined) return kit;
  kit = null;
  if (typeof __DEV__ === 'undefined') return null;
  const key = process.env.EXPO_PUBLIC_SHOTIK_KEY;
  if (key == null || key.length === 0) return null;
  try {
    const sdk = require('@shotik/react-native') as typeof import('@shotik/react-native');
    kit = { ShotikFlowProvider: sdk.ShotikFlowProvider, useFlowStep: sdk.useFlowStep };
  } catch {
    kit = null;
  }
  return kit;
}

export type FlowStepKind = 'onboarding' | 'paywall';
export type FlowStepRow = { id: string; kind: FlowStepKind; route: string };

/**
 * The onboarding's steps as Shotik's flow sees them, in order, ids as
 * Shotik's flow bind named them (the step key in lower case). A step id is an
 * analytics identifier: renaming one splits its chart.
 */
export const ONBOARDING_FLOW: readonly FlowStepRow[] = [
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
]
  .map((id): FlowStepRow => ({ id, kind: 'onboarding', route: '/onboarding' }))
  .concat([
    { id: 'offer', kind: 'paywall', route: '/offer' },
    { id: 'expired', kind: 'paywall', route: '/expired' },
  ]);

function Seen({ id, useFlowStep }: { id: string; useFlowStep: Kit['useFlowStep'] }): null {
  useFlowStep(id);
  return null;
}

/**
 * Tells Shotik which step of the onboarding flow is on screen, and nothing
 * else: it draws nothing, and it sits beside the screen rather than around
 * it, so the screen never waits for Shotik's flow to open (its provider
 * renders nothing until then). Report-only: no copy, order or prop comes
 * from Shotik.
 */
export function FlowStepSeen({ step }: { step: string }): ReactNode {
  const sdk = flowKit();
  if (sdk == null) return null;
  return createElement(
    sdk.ShotikFlowProvider,
    { flow: 'onboarding', steps: [...ONBOARDING_FLOW], paywallAfter: 'plan-reveal', maxWaitMs: 0 },
    createElement(Seen, { id: step, useFlowStep: sdk.useFlowStep }),
  );
}
