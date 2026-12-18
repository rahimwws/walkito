import { useIsFocused } from 'expo-router';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { AccessibilityInfo, AppState } from 'react-native';
import {
  cancelAnimation, Easing, useAnimatedReaction, useReducedMotion, useSharedValue, withTiming,
} from 'react-native-reanimated';

import type { Progress } from './texture';

function subscribe(notify: () => void) {
  const subscription = AppState.addEventListener('change', notify);
  return () => subscription.remove();
}

const foreground = () => AppState.currentState === 'active';

export function useMotion(active: boolean) {
  const focused = useIsFocused();
  const front = useSyncExternalStore(subscribe, foreground, foreground);
  const initial = useReducedMotion();
  const [reduced, setReduced] = useState(initial);
  useEffect(() => {
    let current = true;
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', value => {
      current = false;
      setReduced(value);
    });
    void AccessibilityInfo.isReduceMotionEnabled().then(value => {
      if (current) setReduced(value);
    }).catch(() => {});
    return () => { current = false; sub.remove(); };
  }, []);
  return { visible: active && focused && front, reduced };
}

export function useEntrance(duration: number, ready: boolean, visible: boolean, reduced: boolean) {
  const time = useSharedValue(visible && !reduced ? 0 : duration);
  const entered = useRef(false);
  useEffect(() => {
    if (!ready || !duration) return;
    if (visible && !reduced && !entered.current) {
      time.value = 0;
      time.value = withTiming(duration, { duration, easing: Easing.linear });
    } else {
      time.value = duration;
    }
    if (visible) entered.current = true;
    return () => cancelAnimation(time);
  }, [ready, visible, reduced, duration, time]);
  return time;
}

export function usePose(progress: Progress | undefined, visible: boolean, initial: number) {
  const pose = useSharedValue(initial);
  useAnimatedReaction(
    () => visible ? (progress?.value ?? initial) : null,
    value => {
      if (value !== null) pose.value = value;
    },
  );
  return pose;
}
