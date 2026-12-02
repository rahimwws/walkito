import { describe, expect, test } from 'bun:test';

import { v3Size, v3Vivid } from '@/shared/config/v3';

import { confettiAt, confettiPieces } from './pieces';

const field = { width: 390, height: 844, originY: 0.45 };
const pieces = confettiPieces(v3Size.confettiPieces, field, v3Size.confettiPiece, v3Vivid.length);

describe('confetti', () => {
  test('it deals the pieces it was asked for, in every colour, the same each time', () => {
    expect(pieces).toHaveLength(v3Size.confettiPieces);
    expect(new Set(pieces.map((piece) => piece.tone))).toEqual(new Set(v3Vivid.map((_, i) => i)));
    expect(confettiPieces(v3Size.confettiPieces, field, v3Size.confettiPiece, v3Vivid.length)).toEqual(pieces);
  });

  test('nothing is on screen before the burst, and nothing after it', () => {
    for (const piece of pieces) {
      expect(confettiAt(piece, 0).opacity).toBe(0);
      expect(confettiAt(piece, 1).opacity).toBe(0);
    }
  });

  test('every piece has fallen past the bottom of the screen when the clock ends', () => {
    for (const piece of pieces) {
      expect(field.height * field.originY + confettiAt(piece, 1).y).toBeGreaterThan(field.height);
    }
  });

  test('a piece is thrown up before it falls', () => {
    for (const piece of pieces) {
      const early = piece.start + (1 - piece.start) * 0.15;
      expect(confettiAt(piece, early).y).toBeLessThan(0);
    }
  });

  test('a piece is never wider than a piece may be, and is not asked for from nothing', () => {
    for (const piece of pieces) expect(piece.width).toBeLessThanOrEqual(v3Size.confettiPiece * 1.2);
    expect(confettiPieces(0, field, v3Size.confettiPiece, 5)).toEqual([]);
    expect(confettiPieces(-3, field, v3Size.confettiPiece, 5)).toEqual([]);
  });
});
