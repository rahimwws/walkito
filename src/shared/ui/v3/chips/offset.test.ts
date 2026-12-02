import { describe, expect, test } from 'bun:test';

import { chipOffset, chipWidth } from './offset';

describe('a row of chips', () => {
  test('the chips share the row inside its padding', () => {
    expect(chipWidth(308, 3, 4)).toBe(100);
    expect(chipWidth(308, 0, 4)).toBe(0);
    expect(chipWidth(4, 3, 4)).toBe(0);
  });

  test('the pill sits under the chosen chip, and never off the row', () => {
    expect(chipOffset(0, 308, 3, 4)).toBe(4);
    expect(chipOffset(1, 308, 3, 4)).toBe(104);
    expect(chipOffset(2, 308, 3, 4)).toBe(204);
    expect(chipOffset(7, 308, 3, 4)).toBe(204);
    expect(chipOffset(-1, 308, 3, 4)).toBe(4);
  });
});
