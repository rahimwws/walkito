import { describe, expect, test } from 'bun:test';

import { ringGeometry, ringOffset, ringPercent } from './geometry';

describe('the ring', () => {
  test('the stroke sits inside the square', () => {
    const { radius, circumference } = ringGeometry(132, 12);
    expect(radius).toBe(60);
    expect(circumference).toBeCloseTo(2 * Math.PI * 60, 6);
    expect(ringGeometry(8, 12).radius).toBe(0);
  });

  test('empty at nothing, closed at one, and nothing outside that', () => {
    expect(ringOffset(0, 100)).toBe(100);
    expect(ringOffset(1, 100)).toBe(0);
    expect(ringOffset(0.25, 100)).toBe(75);
    expect(ringOffset(-1, 100)).toBe(100);
    expect(ringOffset(3, 100)).toBe(0);
    expect(ringOffset(Number.NaN, 100)).toBe(100);
  });

  test('it says 100 only when it is closed', () => {
    expect(ringPercent(0)).toBe(0);
    expect(ringPercent(0.5)).toBe(50);
    expect(ringPercent(0.996)).toBe(99);
    expect(ringPercent(1)).toBe(100);
    expect(ringPercent(2)).toBe(100);
  });
});
