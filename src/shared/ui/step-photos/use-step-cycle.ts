import { useEffect, useState } from 'react';

export type StepCycleOptions = {
  /** The photos change by themselves while this is true. */
  running: boolean;
  /** How long each photo stays, in ms. */
  intervalMs?: number;
  /** A step the host has decided on (a rep's phase), which beats the timer. */
  forced?: number | null;
  /** A new move starts over at the first photo. */
  resetKey?: string | number | null;
};

/** How long one photo stands before the next, unless the host paces it. */
const DEFAULT_INTERVAL_MS = 3000;

/**
 * Which step photo is in front: the first, then each of the others in turn
 * while `running`, back to the first after the last, so the move reads as the
 * start and the end of one movement over and over. A tap on a dot (`select`)
 * goes there and the timer starts again from it.
 */
export function useStepCycle(count: number, { running, intervalMs = DEFAULT_INTERVAL_MS, forced = null, resetKey = null }: StepCycleOptions) {
  const [index, setIndex] = useState(0);

  useEffect(() => setIndex(0), [resetKey]);

  useEffect(() => {
    if (!running || forced != null || count < 2) return undefined;
    const id = setTimeout(() => setIndex((now) => (now + 1) % count), intervalMs);
    return () => clearTimeout(id);
  }, [running, forced, count, intervalMs, index]);

  const shown = forced != null ? Math.min(Math.max(forced, 0), Math.max(count - 1, 0)) : Math.min(index, Math.max(count - 1, 0));
  return { index: shown, select: setIndex };
}
