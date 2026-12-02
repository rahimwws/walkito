import { useSyncExternalStore } from 'react';

import { featureFlag, register, setPerson } from '@/shared/lib/analytics';
import { kv } from '@/shared/lib/storage';

import { ONBOARDING_V3_FLAG, createArmStore, type DecideOptions, type OnboardingArm } from './arm';

/** The app's one arm store: the phone's storage, the bundle's env, PostHog. */
const store = createArmStore({
  kv,
  env: process.env.EXPO_PUBLIC_ONBOARDING_V3,
  flag: () => featureFlag(ONBOARDING_V3_FLAG),
  announce: (arm) => {
    register({ onboarding_flow: arm });
    setPerson({ onboarding_flow: arm });
  },
});

/** The arm, or null while it has not been decided (always read as classic). */
export function onboardingArm(): OnboardingArm | null {
  return store.arm();
}

/** Decides if nothing has, and returns the arm. The onboarding gate calls
 * this once the flags have loaded or the wait is over. */
export function decideOnboardingArm(options?: DecideOptions): OnboardingArm {
  return store.decide(options);
}

/** `walkito://open/v3`, `…/v3/off` and `…/v3/auto`. */
export function forceOnboardingArm(arm: OnboardingArm | null): void {
  store.force(arm);
}

export function useOnboardingArm(): OnboardingArm | null {
  return useSyncExternalStore(store.subscribe, store.arm, store.arm);
}
