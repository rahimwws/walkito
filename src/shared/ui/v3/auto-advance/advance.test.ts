import { describe, expect, test } from 'bun:test';

import { advancesByItself, pickResult, showsContinue } from './advance';

describe('a single choice moving on by itself', () => {
  test('only a single choice, and never for a screen reader', () => {
    expect(advancesByItself({ multi: false, screenReader: false })).toBe(true);
    expect(advancesByItself({ multi: true, screenReader: false })).toBe(false);
    expect(advancesByItself({ multi: false, screenReader: true })).toBe(false);
  });

  test('Continue is there exactly when the screen does not move on by itself', () => {
    for (const multi of [false, true]) {
      for (const screenReader of [false, true]) {
        expect(showsContinue({ multi, screenReader })).toBe(!advancesByItself({ multi, screenReader }));
      }
    }
  });

  test('a tap on the answer already chosen skips the wait; any other starts it again', () => {
    expect(pickResult(['a'], 'a', true)).toBe('skip');
    expect(pickResult(['a'], 'b', true)).toBe('wait');
    expect(pickResult([], 'a', true)).toBe('wait');
    expect(pickResult(['a', 'b'], 'a', true)).toBe('wait');
  });

  test('after Back, tapping the saved source schedules an advance just like a different answer', () => {
    expect(pickResult(['friend'], 'friend', false)).toBe('wait');
    expect(pickResult(['friend'], 'google', false)).toBe('wait');
    expect(pickResult(['friend'], 'friend', true)).toBe('skip');
  });
});
