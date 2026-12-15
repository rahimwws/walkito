import { ShotikFlowProvider, useFlowStep } from '@shotik/react-native';
import type { ReactNode } from 'react';

/**
 * The onboarding and its paywall, as a Shotik Flow, report-only.
 *
 * The steps are today's, in today's order, and nothing reads a published
 * order, copy or visibility back: the provider and `useFlowStepView` only say
 * which step is up (`flow_step_view`, through the analytics wrapper's gate).
 * The ids are the v3 onboarding's step keys lower-cased, already analytics
 * identifiers in PostHog; never an answer.
 *
 * `maxWaitMs={0}`: Shotik is held until the app is in front, so nothing waits
 * on the network; the provider takes the cached config or these defaults.
 */
const STEPS = [
  { id: 'welcome', kind: 'onboarding', route: '/onboarding' },
  { id: 'pain', kind: 'onboarding', route: '/onboarding' },
  { id: 'side', kind: 'onboarding', route: '/onboarding' },
  { id: 'morningpain', kind: 'onboarding', route: '/onboarding' },
  { id: 'starting-point', kind: 'onboarding', route: '/onboarding' },
  { id: 'duration', kind: 'onboarding', route: '/onboarding' },
  { id: 'safety', kind: 'onboarding', route: '/onboarding' },
  { id: 'tried', kind: 'onboarding', route: '/onboarding' },
  { id: 'proof-research', kind: 'onboarding', route: '/onboarding' },
  { id: 'goals', kind: 'onboarding', route: '/onboarding' },
  { id: 'role', kind: 'onboarding', route: '/onboarding' },
  { id: 'day', kind: 'onboarding', route: '/onboarding' },
  { id: 'runner', kind: 'onboarding', route: '/onboarding' },
  { id: 'hands-on', kind: 'onboarding', route: '/onboarding' },
  { id: 'toe', kind: 'onboarding', route: '/onboarding' },
  { id: 'bunion', kind: 'onboarding', route: '/onboarding' },
  { id: 'first-move', kind: 'onboarding', route: '/onboarding' },
  { id: 'reward', kind: 'onboarding', route: '/onboarding' },
  { id: 'name', kind: 'onboarding', route: '/onboarding' },
  { id: 'wake', kind: 'onboarding', route: '/onboarding' },
  { id: 'notify', kind: 'onboarding', route: '/onboarding' },
  { id: 'plandays', kind: 'onboarding', route: '/onboarding' },
  { id: 'equipment', kind: 'onboarding', route: '/onboarding' },
  { id: 'source', kind: 'onboarding', route: '/onboarding' },
  { id: 'building', kind: 'onboarding', route: '/onboarding' },
  { id: 'plan-reveal', kind: 'onboarding', route: '/onboarding' },
  { id: 'offer', kind: 'paywall', route: '/offer' },
  { id: 'expired', kind: 'paywall', route: '/expired' },
] as const;

/** Around the onboarding, and around each paywall screen (outside its subtree). */
export function OnboardingFlow({ children }: { children: ReactNode }) {
  return (
    <ShotikFlowProvider flow="onboarding" steps={[...STEPS]} paywallAfter="plan-reveal" maxWaitMs={0}>
      {children}
    </ShotikFlowProvider>
  );
}

/** Says the step is up. `key` is the step's own key (`morningPain`). */
export function useFlowStepView(key: string): void {
  useFlowStep(key.toLowerCase());
}
