/**
 * The four stamp slots on her plan card, one per chapter. Pure, and tested.
 *
 * A slot is empty until its chapter is finished, earned after, and `landing`
 * for the one that has just been earned and is being stamped down now.
 */
export type StampState = 'empty' | 'earned' | 'landing';

/** The slots of a card with `total` of them, `earned` of them earned; `landing` (1-based) is the newest, still landing. */
export function stampStates(earned: number, total: number, landing?: number): StampState[] {
  const count = Math.max(Math.floor(Number.isFinite(total) ? total : 0), 0);
  const done = Math.min(Math.max(Math.floor(Number.isFinite(earned) ? earned : 0), 0), count);
  return Array.from({ length: count }, (_, i) => (i >= done ? 'empty' : i + 1 === landing ? 'landing' : 'earned'));
}
