import { useEffect, type ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';

import { v3Motion } from '@/shared/config';

/** The giving screens' enter curve (spec D8, `enter.give`). */
const RISE = Easing.bezier(0.2, 0.8, 0.2, 1);
const RISE_MS = 320;
const RISE_FROM = 16;

export type V3EnterProps = {
  children: ReactNode;
  /** Start this long after the screen arrives. */
  delay?: number;
  /** `rise`: from 16 pt lower while it fades in. `pop`: from 0.6 with one small overshoot. */
  kind?: 'rise' | 'pop';
  style?: StyleProp<ViewStyle>;
};

/**
 * One thing arriving on a giving screen, on its own beat. Under Reduce Motion
 * it only fades, in 150 ms.
 */
export function V3Enter({ children, delay = 0, kind = 'rise', style }: V3EnterProps) {
  const reduceMotion = useReducedMotion();
  const at = useSharedValue(0);
  useEffect(() => {
    if (reduceMotion) {
      at.value = withDelay(delay, withTiming(1, { duration: v3Motion.timing.stepFade, reduceMotion: ReduceMotion.Never }));
      return;
    }
    at.value =
      kind === 'pop'
        ? withDelay(delay, withSpring(1, { damping: 12, stiffness: 240, mass: 1, reduceMotion: ReduceMotion.Never }))
        : withDelay(delay, withTiming(1, { duration: RISE_MS, easing: RISE, reduceMotion: ReduceMotion.Never }));
    // Once, as it mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const motion = useAnimatedStyle(() => {
    const opacity = Math.min(at.value * (kind === 'pop' ? 8 : 1), 1);
    if (reduceMotion) return { opacity };
    return kind === 'pop'
      ? { opacity, transform: [{ scale: 0.6 + 0.4 * at.value }] }
      : { opacity, transform: [{ translateY: (1 - at.value) * RISE_FROM }] };
  });
  return <Animated.View style={[style, motion]}>{children}</Animated.View>;
}
