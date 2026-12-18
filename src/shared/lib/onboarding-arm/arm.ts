import type { KvBackend } from '@/shared/lib/storage';

/**
 * Which onboarding this person gets: the classic (dark, 1.0.x) flow, or v3
 * (light, pastel), with the paywall drawn to match.
 *
 * The rules, in the order they win:
 *
 * 1. A forced arm. `dev/onboardingArm` on the phone, written by the links
 *    `walkito://open/v3` (v3) and `walkito://open/v3/off` (classic), which work
 *    on a store build too, before the onboarding; `…/v3/auto` takes the
 *    forcing away. Under it, the build's own `EXPO_PUBLIC_ONBOARDING_V3`
 *    (`1` v3, `0` classic), set when the bundle is made.
 * 2. The decision already made (`onboarding/arm`): once a flow has started,
 *    nobody changes arm, on this launch or a later one.
 * 3. The PostHog flag `onboarding_v3`, now only a remote kill switch: v3 is
 *    the default, and only an explicit `false`, `control` or `off` is
 *    classic. A flag that does not exist, has not loaded or is a variant this
 *    build does not know is v3. The flags are not loaded on the first frame
 *    of a first launch (the client is only made once the app is in front),
 *    so the onboarding gate waits for them, at most `ARM_WAIT_MS`, and then
 *    decides; no answer in time is v3, and is kept like any other decision.
 *    Somebody already inside the classic flow stays in it, and the flag is
 *    not read for them at all.
 * 4. Every decision is announced: the super property and the person property
 *    `onboarding_flow`, so every later event, the paywall's and RevenueCat's
 *    server-side ones included, can be split by arm.
 *
 * Kept free of React Native so the rules can
 * be tested with the storage and the flag faked.
 */
export type OnboardingArm = 'classic' | 'v3';

export const ONBOARDING_V3_FLAG = 'onboarding_v3';

/** How long the gate waits for the flags, from the moment the app is in front. */
export const ARM_WAIT_MS = 1500;

export const FORCED_ARM_KEY = 'dev/onboardingArm';
export const DECIDED_ARM_KEY = 'onboarding/arm';

function armOf(value: unknown): OnboardingArm | null {
  return value === 'v3' || value === 'classic' ? value : null;
}

/** `EXPO_PUBLIC_ONBOARDING_V3`: `1` is v3, `0` is classic, anything else says nothing. */
export function armFromEnv(value: string | undefined): OnboardingArm | null {
  if (value === '1') return 'v3';
  if (value === '0') return 'classic';
  return null;
}

/** The flag's value as an arm: v3 unless the kill switch is thrown, which is
 * `false`, `control` or `off`. No answer is v3. */
export function armFromFlag(flag: string | boolean | null | undefined): OnboardingArm {
  return flag === false || flag === 'control' || flag === 'off' ? 'classic' : 'v3';
}

export type ArmDeps = {
  kv: Pick<KvBackend, 'getString' | 'set' | 'remove'>;
  /** `process.env.EXPO_PUBLIC_ONBOARDING_V3` as the bundle has it. */
  env: string | undefined;
  /** Reads the flag. Reading records the exposure, so it is asked for only
   * when the decision really rests on it. */
  flag: () => string | boolean | null;
  /** Rule 4. Called once per arm per run of the app. */
  announce: (arm: OnboardingArm) => void;
};

export type DecideOptions = {
  fullIntake?: boolean;
  /** A classic flow is already under way on this phone (its saved place):
   * it stays classic, whatever the flag says. */
  classicInProgress?: boolean;
};

export type ArmStore = {
  /** The arm, or null while it has not been decided. */
  arm: () => OnboardingArm | null;
  /** Decides if nothing has, keeps the decision, announces it, returns it. */
  decide: (options?: DecideOptions) => OnboardingArm;
  /** Rule 1's switch on the phone. Null takes the forcing away. */
  force: (arm: OnboardingArm | null) => void;
  subscribe: (listener: () => void) => () => void;
};

export function createArmStore(deps: ArmDeps): ArmStore {
  const listeners = new Set<() => void>();
  let announced: OnboardingArm | null = null;

  const forced = () => armOf(deps.kv.getString(FORCED_ARM_KEY)) ?? armFromEnv(deps.env);
  const arm = () => forced() ?? armOf(deps.kv.getString(DECIDED_ARM_KEY));
  const announce = (next: OnboardingArm) => {
    if (announced === next) return;
    announced = next;
    deps.announce(next);
  };
  const emit = () => {
    for (const listener of [...listeners]) listener();
  };

  return {
    arm,
    decide({ classicInProgress = false, fullIntake = false } = {}) {
      if (fullIntake) {
        if (arm() !== 'v3') {
          deps.kv.set(DECIDED_ARM_KEY, 'v3');
          emit();
        }
        announce('v3');
        return 'v3';
      }
      const known = arm();
      if (known != null) {
        announce(known);
        return known;
      }
      const next = classicInProgress ? 'classic' : armFromFlag(deps.flag());
      deps.kv.set(DECIDED_ARM_KEY, next);
      announce(next);
      emit();
      return next;
    },
    force(next) {
      if (next == null) deps.kv.remove(FORCED_ARM_KEY);
      else deps.kv.set(FORCED_ARM_KEY, next);
      const now = arm();
      if (now != null) announce(now);
      emit();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
