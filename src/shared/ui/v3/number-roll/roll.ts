/**
 * A number counting up to its value. Pure, and tested.
 *
 * Quick off the mark and slow into place, so the last digits can be read as
 * they land; whole numbers only, and exactly the value at the end, whatever
 * the frame times were.
 */
export function rollValue(from: number, to: number, progress: number): number {
  if (!(progress > 0)) return from;
  if (progress >= 1) return to;
  const eased = 1 - (1 - progress) ** 3;
  return Math.round(from + (to - from) * eased);
}
