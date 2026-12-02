import { describe, expect, test } from 'bun:test';

import { behindOf } from './behind';

describe('what is stacked behind the one in front', () => {
  test('none to two, each narrower, lower and paler than the one before', () => {
    expect(behindOf(0, 14, 11)).toEqual([]);
    expect(behindOf(1, 14, 11)).toEqual([{ inset: 14, drop: 11, fade: 0.75 }]);
    expect(behindOf(2, 14, 11)).toEqual([
      { inset: 14, drop: 11, fade: 0.75 },
      { inset: 28, drop: 22, fade: 0.5 },
    ]);
  });

  test('more than two is two, and nonsense is none', () => {
    expect(behindOf(9, 14, 11)).toHaveLength(2);
    expect(behindOf(Number.NaN, 14, 11)).toEqual([]);
    expect(behindOf(-1, 14, 11)).toEqual([]);
  });
});
