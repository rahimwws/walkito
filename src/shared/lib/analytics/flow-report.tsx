import { shotikRoot } from './shotik-root';

/**
 * The onboarding-to-paywall funnel, as Shotik's flow sees it.
 *
 * The ids are analytics identifiers, like `events.ts`: renaming one splits
 * every chart at the day it shipped. The onboarding's are its v3 step keys,
 * lower-cased, then the two paywalls.
 */
const FLOW = 'onboarding';
const PAYWALL_AFTER = 'plan-reveal';
const ONBOARDING_STEPS = [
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
const PAYWALL_STEPS = ['offer', 'expired'] as const;

export type FlowStepId = (typeof ONBOARDING_STEPS)[number] | (typeof PAYWALL_STEPS)[number];

const STEPS = [
  ...ONBOARDING_STEPS.map((id) => ({ id, kind: 'onboarding' as const, route: '/onboarding' })),
  ...PAYWALL_STEPS.map((id) => ({ id, kind: 'paywall' as const, route: `/${id}` })),
];

/** A v3 onboarding step key as the flow knows it (`morningPain` → `morningpain`). */
export function flowStepOf(key: string): FlowStepId | null {
  const id = key.toLowerCase();
  return (STEPS.some((step) => step.id === id) ? id : null) as FlowStepId | null;
}

const sdk = shotikRoot();

function StepSeen({ id }: { id: FlowStepId }) {
  sdk!.useFlowStep(id);
  return null;
}

/**
 * Tells Shotik which step of the flow is on screen. Report only: it draws
 * nothing and steers nothing (what the hook could say comes next is never
 * read), so the screens are exactly what their own code makes them.
 *
 * Placed beside a screen's content, never around it: the SDK's provider
 * renders nothing until its flow is open, and wrapped around the onboarding
 * that would be a blank first frame. Nothing is sent until analytics' hold
 * opens. Without Shotik it is nothing at all.
 */
export function FlowStepReport({ step }: { step: FlowStepId | null }) {
  if (sdk == null || step == null) return null;
  const { ShotikFlowProvider } = sdk;
  return (
    <ShotikFlowProvider flow={FLOW} steps={STEPS} paywallAfter={PAYWALL_AFTER} maxWaitMs={0}>
      <StepSeen id={step} />
    </ShotikFlowProvider>
  );
}
