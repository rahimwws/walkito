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
    expect(pickResult(['a'], 'a')).toBe('skip');
    expect(pickResult(['a'], 'b')).toBe('wait');
    expect(pickResult([], 'a')).toBe('wait');
    expect(pickResult(['a', 'b'], 'a')).toBe('wait');
  });
});
