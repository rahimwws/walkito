/**
 * A scale of whole numbers along a track. Pure, and tested.
 *
 * `inset` is the room the thumb needs at each end, so the first and last
 * numbers sit with the thumb wholly on the track.
 */
export function scaleValueAt(x: number, width: number, min: number, max: number, inset = 0): number {
  'worklet';
  const span = width - inset * 2;
  if (!(span > 0) || max <= min) return min;
  const share = Math.min(Math.max((x - inset) / span, 0), 1);
  return min + Math.round(share * (max - min));
}

/** Where a value's stop is along the track, from its left edge. */
export function scaleOffsetOf(value: number, width: number, min: number, max: number, inset = 0): number {
  'worklet';
  const span = Math.max(width - inset * 2, 0);
  if (max <= min) return inset;
  const share = Math.min(Math.max((value - min) / (max - min), 0), 1);
  return inset + share * span;
}

/** One step up or down, kept on the scale: what VoiceOver's swipe does. */
export function scaleNudge(value: number, by: number, min: number, max: number): number {
  return Math.min(Math.max(value + by, min), max);
}
