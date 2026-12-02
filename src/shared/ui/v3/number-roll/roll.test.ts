import { describe, expect, test } from 'bun:test';

import { rollValue } from './roll';

describe('a number counting up', () => {
  test('it starts where it was and ends exactly on the value', () => {
    expect(rollValue(0, 25, 0)).toBe(0);
    expect(rollValue(0, 25, 1)).toBe(25);
    expect(rollValue(0, 25, 1.4)).toBe(25);
    expect(rollValue(12, 25, -0.2)).toBe(12);
    expect(rollValue(0, 25, Number.NaN)).toBe(0);
  });

  test('whole numbers all the way, never past the value, never back', () => {
    let before = 0;
    for (let frame = 0; frame <= 60; frame += 1) {
      const now = rollValue(0, 87, frame / 60);
      expect(Number.isInteger(now)).toBe(true);
      expect(now).toBeGreaterThanOrEqual(before);
      expect(now).toBeLessThanOrEqual(87);
      before = now;
    }
  });

  test('most of the way in the first half: the last digits are the slow ones', () => {
    expect(rollValue(0, 100, 0.5)).toBeGreaterThan(80);
  });

  test('it counts down the same way', () => {
    expect(rollValue(10, 3, 1)).toBe(3);
    expect(rollValue(10, 3, 0.5)).toBeLessThan(10);
  });
});
