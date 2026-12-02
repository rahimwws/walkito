import { describe, expect, test } from 'bun:test';

import { BUILD_MS, BUILD_TICKS, buildProgress, easeInOutCubic, rowsTicked } from './building';

describe('the loader clock', () => {
  test('starts at nothing, ends at everything, passes the middle at half', () => {
    expect(buildProgress(0)).toBe(0);
    expect(buildProgress(BUILD_MS)).toBe(1);
    expect(buildProgress(BUILD_MS / 2)).toBeCloseTo(0.5, 5);
    expect(buildProgress(BUILD_MS * 3)).toBe(1);
    expect(buildProgress(-50)).toBe(0);
  });

  test('slow at the ends, quick in the middle', () => {
    expect(easeInOutCubic(0.1)).toBeLessThan(0.1);
    expect(easeInOutCubic(0.9)).toBeGreaterThan(0.9);
    expect(easeInOutCubic(Number.NaN)).toBe(0);
  });

  test('rows tick at 12, 30, 48, 66 and 84 per cent, one after the other', () => {
    expect(BUILD_TICKS).toEqual([0.12, 0.3, 0.48, 0.66, 0.84]);
    expect(rowsTicked(0)).toBe(0);
    expect(rowsTicked(0.119)).toBe(0);
    expect(rowsTicked(0.12)).toBe(1);
    expect(rowsTicked(0.5)).toBe(3);
    expect(rowsTicked(0.84)).toBe(5);
    expect(rowsTicked(1)).toBe(5);
  });
});
