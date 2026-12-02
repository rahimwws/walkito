import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { useSplashScheme } from '@/shared/lib/theme';

import { REVEAL_MS, UNMOUNT_GRACE_MS } from './reveal-math';
import { SplashCover } from './splash-cover';

/**
 * The launch frame, held by a screen that cannot draw yet: the same cover
 * `SplashReveal` fades off the app, so when the splash's own overlay leaves
 * while this one is up, no pixel changes. Once `waiting` is over it fades
 * off whatever the screen has put under it, as long as the splash takes
 * (`REVEAL_MS`), and unmounts.
 *
 * The fade starts two frames after the wait ends, so what is under it has
 * been laid out and painted before any of it shows through. It takes every
 * touch while it waits and none while it leaves.
 */
export function SplashHold({ waiting }: { waiting: boolean }) {
  const scheme = useSplashScheme();
  const [gone, setGone] = useState(false);
  const cover = useSharedValue(1);

  useEffect(() => {
    if (waiting) return undefined;
    let second = 0;
    const done = () => setGone(true);
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => {
        cover.value = withTiming(
          0,
          { duration: REVEAL_MS, easing: Easing.out(Easing.quad), reduceMotion: ReduceMotion.Never },
          (finished) => {
            'worklet';
            if (finished) scheduleOnRN(done);
          },
        );
      });
    });
    // Removed even if the animation's completion never arrives.
    const timer = setTimeout(done, REVEAL_MS + UNMOUNT_GRACE_MS);
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
      clearTimeout(timer);
    };
  }, [waiting, cover]);

  const style = useAnimatedStyle(() => ({ opacity: cover.value }));
  if (gone) return null;
  return (
    <Animated.View
      pointerEvents={waiting ? 'auto' : 'none'}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[StyleSheet.absoluteFill, style]}>
      <SplashCover scheme={scheme} />
    </Animated.View>
  );
}
