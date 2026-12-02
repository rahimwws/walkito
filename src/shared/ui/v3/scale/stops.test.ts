import { describe, expect, test } from 'bun:test';

import { scaleNudge, scaleOffsetOf, scaleValueAt } from './stops';

describe('the scale', () => {
  test('a touch lands on the nearest whole number', () => {
    expect(scaleValueAt(0, 300, 0, 10)).toBe(0);
    expect(scaleValueAt(300, 300, 0, 10)).toBe(10);
    expect(scaleValueAt(150, 300, 0, 10)).toBe(5);
    expect(scaleValueAt(44, 300, 0, 10)).toBe(1);
    expect(scaleValueAt(46, 300, 0, 10)).toBe(2);
  });

  test('past either end is the end', () => {
    expect(scaleValueAt(-40, 300, 0, 10)).toBe(0);
    expect(scaleValueAt(900, 300, 0, 10)).toBe(10);
  });

  test('the thumb keeps its room at the ends', () => {
    expect(scaleValueAt(18, 336, 0, 10, 18)).toBe(0);
    expect(scaleValueAt(318, 336, 0, 10, 18)).toBe(10);
    expect(scaleOffsetOf(0, 336, 0, 10, 18)).toBe(18);
    expect(scaleOffsetOf(10, 336, 0, 10, 18)).toBe(318);
    expect(scaleOffsetOf(5, 336, 0, 10, 18)).toBe(168);
  });

  test('every number is where a touch on it finds it again', () => {
    for (let value = 0; value <= 10; value += 1) {
      expect(scaleValueAt(scaleOffsetOf(value, 336, 0, 10, 18), 336, 0, 10, 18)).toBe(value);
    }
  });

  test('a track not measured yet, or a scale of one number, is its first number', () => {
    expect(scaleValueAt(100, 0, 0, 10)).toBe(0);
    expect(scaleValueAt(100, 300, 4, 4)).toBe(4);
    expect(scaleOffsetOf(4, 300, 4, 4, 18)).toBe(18);
  });

  test('a nudge stays on the scale', () => {
    expect(scaleNudge(5, 1, 0, 10)).toBe(6);
    expect(scaleNudge(10, 1, 0, 10)).toBe(10);
    expect(scaleNudge(0, -1, 0, 10)).toBe(0);
  });
});
