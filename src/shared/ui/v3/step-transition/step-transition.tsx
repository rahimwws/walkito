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
  /** The step asked for. A change of key is a change of step. */
  stepKey: string;
  /** Which way the flow moved to get here: 1 forward, -1 back. */
  direction: 1 | -1;
  /** Called with a step's key as it takes the screen: at the swap, not when
   * it was asked for. What stands outside the body (a header) changes then. */
  onShown?: (stepKey: string) => void;
  children: ReactNode;
};

/** Past the exit's own length, the swap happens even if the animation's
 * completion never arrives: a step must never be left off the screen. */
const SWAP_GRACE_MS = 250;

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
 * Under Reduce Motion nothing slides: the old body fades out where it
 * stands and the new one fades in.
 */
export function V3StepTransition({ stepKey, direction, onShown, children }: V3StepTransitionProps) {
  const reduceMotion = useReducedMotion();
  const [shown, setShown] = useState(stepKey);
  /** The step on screen as last rendered: what stays up while it leaves. */
  const last = useRef(children);
  if (stepKey === shown) last.current = children;
  const wanted = useRef(stepKey);
  wanted.current = stepKey;
  const report = useRef(onShown);
  report.current = onShown;

  const settled = useSharedValue(1);
  const side = useSharedValue(1);
  const slide = reduceMotion ? 0 : v3Motion.timing.stepSlide;

  const swap = useCallback(() => setShown(wanted.current), []);

  const arrive = useCallback(
    (from: number) => {
      side.value = from;
      settled.value = withTiming(1, {
        duration: reduceMotion ? v3Motion.timing.stepFade : v3Motion.timing.stepEnter,
        easing: Easing.bezier(...v3Motion.easing.settle),
        reduceMotion: ReduceMotion.Never,
      });
    },
    [reduceMotion, settled, side],
  );

  const mounted = useRef(false);

  // A new step asked for: the one on screen leaves, towards where it came from.
  useEffect(() => {
    if (stepKey === shown) {
      // Asked back to the step still on screen (forward, then back, inside
      // the exit): it stays, and comes back from where it had got to.
      if (mounted.current) arrive(side.value);
      return undefined;
    }
    const duration = reduceMotion ? v3Motion.timing.stepFade : v3Motion.timing.stepExit;
    side.value = -direction;
    settled.value = withTiming(
      0,
      { duration, easing: Easing.bezier(...v3Motion.easing.exit), reduceMotion: ReduceMotion.Never },
      (finished) => {
        'worklet';
        if (finished) scheduleOnRN(swap);
      },
    );
    const timer = setTimeout(swap, duration + SWAP_GRACE_MS);
    return () => clearTimeout(timer);
    // `shown` follows the swap; the step asked for is the trigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepKey]);

  // Swapped: the new one arrives from the side the flow is heading to.
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    report.current?.(shown);
    arrive(direction);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown]);

  const motion = useAnimatedStyle(() => ({
    opacity: settled.value,
    transform: [{ translateX: (1 - settled.value) * slide * side.value }],
  }));

  return <MotionContext.Provider value={motion}>{stepKey === shown ? children : last.current}</MotionContext.Provider>;
}
