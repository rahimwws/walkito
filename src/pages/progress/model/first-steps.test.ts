import { describe, expect, test } from 'bun:test';

import { adaptationsOf, readingsOf } from './progress-data';

describe('readingsOf', () => {
  test('keeps only the mornings with a reading, dated, oldest first', () => {
    expect(readingsOf([null, 4, null, 0, 6], '2026-12-14')).toEqual([
      { date: '2026-12-11', value: 4 },
      { date: '2026-12-13', value: 0 },
      { date: '2026-12-14', value: 6 },
    ]);
  });

  test('an empty history is an empty list, not a filled one', () => {
    expect(readingsOf([null, null, null], '2026-12-14')).toEqual([]);
    expect(readingsOf([], '2026-12-14')).toEqual([]);
  });
});

describe('adaptationsOf', () => {
  test('a plan as written has none', () => {
    expect(adaptationsOf({ progressionOffset: 0, focus: 'foot' })).toEqual([]);
  });

  test('a step back and a calf or hip focus are named', () => {
    expect(adaptationsOf({ progressionOffset: -1, focus: 'calf' })).toEqual([
      { kind: 'stepped-back', steps: 1 },
      { kind: 'focus', focus: 'calf' },
    ]);
    expect(adaptationsOf({ progressionOffset: 0, focus: 'hip' })).toEqual([{ kind: 'focus', focus: 'hip' }]);
  });
});
