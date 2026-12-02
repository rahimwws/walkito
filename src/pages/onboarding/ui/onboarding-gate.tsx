import { useEffect, useState } from 'react';
import { AppState, StyleSheet, View } from 'react-native';

import { onFlagsReady } from '@/shared/lib/analytics';
import { ARM_WAIT_MS, decideOnboardingArm, useOnboardingArm } from '@/shared/lib/onboarding-arm';
import { SplashHold } from '@/shared/ui/splash';

import { loadProgress } from '../model/progress';
import { OnboardingV3Page } from '../v3';
import { OnboardingPage as ClassicOnboardingPage } from './onboarding-page';

/**
 * The `onboarding` route: the classic flow or v3, by arm
 * (`@/shared/lib/onboarding-arm`).
 *
 * With the arm known as the screen mounts (forced, decided on an earlier
 * launch, or a classic flow already under way) the page is there on the
 * first frame, with nothing of this gate's around it: the classic flow is
 * exactly what it was.
 *
 * On a first launch the arm rests on a PostHog flag that has not loaded: the
 * analytics client is only made once the app is in front. Then the gate
 * holds the launch frame, the native splash's own colour and wordmark, so
 * the splash appears to stay a little longer and nothing flashes; it decides
 * as the flags load or `ARM_WAIT_MS` after the app came to the front,
 * whichever is first, and fades the frame off the first screen the way the
 * splash itself leaves. No flag in time is classic, and is kept: nobody
 * changes flow on a later launch.
 */
export function OnboardingGate() {
  const known = useOnboardingArm();
  /** A classic flow already under way stays classic, and no flag is read for
   * it. Read once, as the screen mounts, like the place it resumes. */
  const [classicInProgress] = useState(() => known == null && loadProgress() != null);
  const arm = known ?? (classicInProgress ? 'classic' : null);
  /** This mount had to wait, so there is a launch frame to take off. */
  const [waited] = useState(() => arm == null);

  useEffect(() => {
    // Known already: kept if it was not, and announced once per run.
    if (known != null || classicInProgress) {
      decideOnboardingArm({ classicInProgress });
      return undefined;
    }
    let timer: ReturnType<typeof setTimeout> | null = null;
    const decide = () => {
      decideOnboardingArm();
    };
    const stopFlags = onFlagsReady(decide);
    // The wait is counted from the moment somebody is looking: a launch in
    // the background (HealthKit's delivery) waits for the app to be opened.
    const count = () => {
      if (timer == null && AppState.currentState === 'active') timer = setTimeout(decide, ARM_WAIT_MS);
    };
    const subscription = AppState.addEventListener('change', count);
    count();
    return () => {
      stopFlags();
      subscription.remove();
      if (timer != null) clearTimeout(timer);
    };
  }, [known, classicInProgress]);

  const page = arm === 'v3' ? <OnboardingV3Page /> : arm === 'classic' ? <ClassicOnboardingPage /> : null;
  if (!waited) return page;
  return (
    <View style={styles.fill}>
      {page}
      <SplashHold waiting={arm == null} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});
