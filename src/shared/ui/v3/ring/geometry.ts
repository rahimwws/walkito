/** The ring's arithmetic. Pure, and tested. */

export function ringGeometry(size: number, stroke: number): { radius: number; circumference: number } {
  const radius = Math.max((size - stroke) / 2, 0);
  return { radius, circumference: 2 * Math.PI * radius };
}

/** How much of the stroke is held back at `progress` (0 to 1): all of it at
 * nothing, none of it when the ring is closed. */
export function ringOffset(progress: number, circumference: number): number {
  const done = Number.isFinite(progress) ? Math.min(Math.max(progress, 0), 1) : 0;
  return circumference * (1 - done);
}

/** The whole percentage the ring shows. 100 only when it is closed. */
export function ringPercent(progress: number): number {
  const done = Number.isFinite(progress) ? Math.min(Math.max(progress, 0), 1) : 0;
  return done >= 1 ? 100 : Math.min(Math.round(done * 100), 99);
}
