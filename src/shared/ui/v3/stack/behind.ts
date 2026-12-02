/**
 * The cards or banners behind the one in front: none to two, each narrower,
 * lower and paler than the one before. Pure, and tested.
 */
export type Behind = { inset: number; drop: number; fade: number };

export function behindOf(count: number, inset: number, drop: number): Behind[] {
  const behind = Math.min(Math.max(Math.floor(Number.isFinite(count) ? count : 0), 0), 2);
  return Array.from({ length: behind }, (_, i) => ({ inset: inset * (i + 1), drop: drop * (i + 1), fade: 0.75 - i * 0.25 }));
}
