import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

import { v3Motion } from '@/shared/config';

import { pickResult } from './advance';

/** Whether VoiceOver (or TalkBack) is running, kept up to date. */
export function useScreenReader(): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    let live = true;
    void AccessibilityInfo.isScreenReaderEnabled().then((enabled) => live && setOn(enabled));
    const subscription = AccessibilityInfo.addEventListener('screenReaderChanged', setOn);
    return () => {
      live = false;
      subscription.remove();
    };
  }, []);
  return on;
}

export type V3AutoAdvance = {
  /** A screen reader is on: no moving on by itself, and Continue stays. */
  screenReader: boolean;
  /** Run `then` after `ms` (`v3Motion.timing.pickAdvance` by default); a pick inside the wait replaces it. */
  schedule: (then: () => void, ms?: number) => void;
  skipIfPending: (chosen: readonly string[], value: string) => boolean;
  /** Drop what is waiting. */
  cancel: () => void;
};

/** The timer behind a single choice moving on. See `./advance` for the rules. */
export function useV3AutoAdvance(): V3AutoAdvance {
  const screenReader = useScreenReader();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const waiting = useRef<(() => void) | null>(null);

  const cancel = useCallback(() => {
    if (timer.current != null) clearTimeout(timer.current);
    timer.current = null;
    waiting.current = null;
  }, []);

  const skip = useCallback(() => {
    const then = waiting.current;
    cancel();
    then?.();
  }, [cancel]);

  const skipIfPending = (chosen: readonly string[], value: string) => {
    if (pickResult(chosen, value, waiting.current != null) !== 'skip') return false;
    skip();
    return true;
  };

  const schedule = useCallback(
    (then: () => void, ms: number = v3Motion.timing.pickAdvance) => {
      cancel();
      waiting.current = then;
      timer.current = setTimeout(skip, ms);
    },
    [cancel, skip],
  );

  useEffect(() => cancel, [cancel]);

  return { screenReader, schedule, skipIfPending, cancel };
}
