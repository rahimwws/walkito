/**
 * Confetti, as arithmetic. Pure, and tested.
 *
 * Every piece is dealt from a seeded sequence, so a burst is the same burst
 * each time (testable, and no two renders of one screen disagree). One clock
 * runs 0 to 1 over the burst; each piece starts a little after 0 and ends
 * exactly at 1, below the bottom of the screen.
 */
export type ConfettiPiece = {
  /** The share of the burst's length it waits before it is thrown. */
  start: number;
  drift: number;
  throwUp: number;
  /** How far it falls by the end: past the bottom of the screen. */
  fall: number;
  spin: number;
  tilt: number;
  width: number;
  height: number;
  round: boolean;
  /** Which of the colours it takes. */
  tone: number;
};

/** `reach` (0 to 1, default 1) shrinks the burst to a corner of the screen: how far it is thrown, spread and falls. */
export type ConfettiField = { width: number; height: number; originY: number; reach?: number };

/** How long the first piece may wait to be thrown, as a share of the burst. */
const MAX_START = 0.18;
/** Past the bottom edge, so the last of it is not left hanging at the border. */
const OFF_BOTTOM = 48;

function sequence(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

export function confettiPieces(count: number, field: ConfettiField, piece: number, tones: number, seed = 7): ConfettiPiece[] {
  const next = sequence(seed);
  const reach = field.reach ?? 1;
  const below = field.height * (1 - field.originY) * reach;
  return Array.from({ length: Math.max(count, 0) }, (_, i) => {
    const throwUp = field.height * (0.28 + next() * 0.3) * reach;
    const round = next() < 0.35;
    const width = piece * (0.6 + next() * 0.6);
    return {
      start: next() * MAX_START,
      drift: (next() - 0.5) * field.width * 0.95 * reach,
      throwUp,
      fall: below + throwUp + OFF_BOTTOM,
      spin: (next() * 4 - 2) * 360,
      tilt: next() * 360,
      width,
      height: round ? width : width * (1.3 + next() * 0.5),
      round,
      tone: i % Math.max(tones, 1),
    };
  });
}

/** Where a piece is, how it is turned and how visible it is, `clock` being the burst's 0 to 1. */
export function confettiAt(piece: ConfettiPiece, clock: number): { x: number; y: number; rotate: number; opacity: number } {
  'worklet';
  const raw = (clock - piece.start) / (1 - piece.start);
  const p = raw < 0 ? 0 : raw > 1 ? 1 : raw;
  return {
    x: piece.drift * p,
    y: -piece.throwUp * p + piece.fall * p * p,
    rotate: piece.tilt + piece.spin * p,
    opacity: p === 0 ? 0 : p < 0.75 ? 1 : 1 - (p - 0.75) / 0.25,
  };
}
