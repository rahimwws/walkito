import { describe, expect, test } from 'bun:test';

import { SCORES, WORSE_BY, scoreDay } from './morning-score';

describe('the morning score', () => {
  test('is asked from the day after Day 1, through the first week, with Day 1 done', () => {
    expect(scoreDay(1, 1)).toBe(false);
    expect(scoreDay(2, 1)).toBe(true);
    expect(scoreDay(7, 3)).toBe(true);
    expect(scoreDay(8, 5)).toBe(false);
    expect(scoreDay(2, 0)).toBe(false);
  });

  test('offers 0 to 10', () => {
    expect(SCORES).toHaveLength(11);
    expect(SCORES[0]).toBe(0);
    expect(SCORES[10]).toBe(10);
  });

  test('worse means two points up', () => {
    expect(WORSE_BY).toBe(2);
  });
});
