import { describe, expect, test } from 'bun:test';

import { stampStates } from './stamps';

describe('the stamp slots', () => {
  test('empty until earned, then earned', () => {
    expect(stampStates(0, 4)).toEqual(['empty', 'empty', 'empty', 'empty']);
    expect(stampStates(2, 4)).toEqual(['earned', 'earned', 'empty', 'empty']);
    expect(stampStates(4, 4)).toEqual(['earned', 'earned', 'earned', 'earned']);
  });

  test('the newest one lands', () => {
    expect(stampStates(1, 4, 1)).toEqual(['landing', 'empty', 'empty', 'empty']);
    expect(stampStates(3, 4, 3)).toEqual(['earned', 'earned', 'landing', 'empty']);
  });

  test('a landing slot that is not earned yet stays empty; nonsense is held to the card', () => {
    expect(stampStates(1, 4, 3)).toEqual(['earned', 'empty', 'empty', 'empty']);
    expect(stampStates(9, 4)).toEqual(['earned', 'earned', 'earned', 'earned']);
    expect(stampStates(Number.NaN, 4)).toEqual(['empty', 'empty', 'empty', 'empty']);
    expect(stampStates(2, -1)).toEqual([]);
  });
});
