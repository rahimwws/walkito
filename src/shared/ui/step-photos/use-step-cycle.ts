import { useEffect, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';

export type StepCycleOptions = {
  running: boolean;
  intervalMs?: number;
  /** A step the host has decided on (a rep's phase), which beats the timer. */
  forced?: number | null;
  resetKey?: string | number | null;
};

const DEFAULT_INTERVAL_MS = 3000;

export function useStepCycle(count: number, { running, intervalMs = DEFAULT_INTERVAL_MS, forced = null, resetKey = null }: StepCycleOptions) {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [manual, setManual] = useState(false);

  useEffect(() => {
    setIndex(0);
    setManual(false);
  }, [resetKey]);

  useEffect(() => {
    if (!running || reduceMotion || forced != null || manual || index >= count - 1) return undefined;
    const id = setTimeout(() => setIndex(index + 1), intervalMs);
    return () => clearTimeout(id);
  }, [running, forced, count, intervalMs, index, manual, reduceMotion]);

  const shown = forced != null && !manual && !reduceMotion ? forced : index;
  return {
    index: Math.max(0, Math.min(shown, count - 1)),
    select: (next: number) => {
      setManual(true);
      setIndex(next);
    },
  };
}
