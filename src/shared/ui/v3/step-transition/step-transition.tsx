import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { ViewStyle } from 'react-native';
import {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
  type AnimatedStyle,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { v3Motion } from '@/shared/config';

type Motion = AnimatedStyle<ViewStyle>;

const MotionContext = createContext<Motion | null>(null);

/**
 * The style that moves a step's body, for whatever draws that body
 * (`V3Body` takes it by itself). Null outside a `V3StepTransition`.
 */
export function useV3StepMotion(): Motion | null {
  return useContext(MotionContext);
}

export type V3StepTransitionProps = {
  /** The step on screen. A change of key is a change of step. */
  stepKey: string;
  /** Which way the flow moved to get here: 1 forward, -1 back. */
  direction: 1 | -1;
  children: ReactNode;
};

/**
 * One step leaving and the next arriving: out first, then the swap, then in,
 * so nothing is seen mid-swap. Forward, the old body slides off to the left
 * and the new one comes in from the right; back, the other way round.
 *
 * Only the body moves. It takes its motion from context (`useV3StepMotion`),
 * so the bottom action area of the old step is replaced by the new step's in
 * one frame, and a button that both steps have holds still. Until the swap
 * the old step is drawn as it last was, the answer just given included.
 *
 * Under Reduce Motion nothing slides: the bodies cross-fade.
 */
export function V3StepTransition({ stepKey, direction, children }: V3StepTransitionProps) {
  const reduceMotion = useReducedMotion();
  const [shown, setShown] = useState(stepKey);
  /** The step on screen as last rendered: what stays up while it leaves. */
  const last = useRef(children);
  if (stepKey === shown) last.current = children;
  const wanted = useRef(stepKey);
  wanted.current = stepKey;

  const settled = useSharedValue(1);
  const side = useSharedValue(1);
  const slide = reduceMotion ? 0 : v3Motion.timing.stepSlide;

  const swap = useCallback(() => setShown(wanted.current), []);

  // A new step asked for: the one on screen leaves, towards where it came from.
  useEffect(() => {
    if (stepKey === shown) return;
    side.value = -direction;
    settled.value = withTiming(
      0,
      {
        duration: reduceMotion ? v3Motion.timing.stepFade : v3Motion.timing.stepExit,
        easing: Easing.bezier(...v3Motion.easing.exit),
        reduceMotion: ReduceMotion.Never,
      },
      (finished) => {
        'worklet';
        if (finished) scheduleOnRN(swap);
      },
    );
    // `shown` follows the swap; the step asked for is the trigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepKey]);

  // Swapped: the new one arrives from the side the flow is heading to.
  const mounted = useRef(false);
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    side.value = direction;
    settled.value = withTiming(1, {
      duration: reduceMotion ? v3Motion.timing.stepFade : v3Motion.timing.stepEnter,
      easing: Easing.bezier(...v3Motion.easing.settle),
      reduceMotion: ReduceMotion.Never,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown]);

  const motion = useAnimatedStyle(() => ({
    opacity: settled.value,
    transform: [{ translateX: (1 - settled.value) * slide * side.value }],
  }));

  return <MotionContext.Provider value={motion}>{stepKey === shown ? children : last.current}</MotionContext.Provider>;
}
