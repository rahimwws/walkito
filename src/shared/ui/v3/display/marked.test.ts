import { describe, expect, test } from 'bun:test';

import { plainOf, splitMarked, stepsDown } from './marked';

describe('a marked sentence', () => {
  test('the marked part is the lit run, wherever the language puts it', () => {
    expect(splitMarked('That is [25 minutes] a week')).toEqual([
      { text: 'That is ', lit: false },
      { text: '25 minutes', lit: true },
      { text: ' a week', lit: false },
    ]);
    expect(splitMarked('[25 минут] в неделю')).toEqual([
      { text: '25 минут', lit: true },
      { text: ' в неделю', lit: false },
    ]);
    expect(splitMarked('Mornings, [5 of 10]')).toEqual([
      { text: 'Mornings, ', lit: false },
      { text: '5 of 10', lit: true },
    ]);
  });

  test('a sentence with no mark is one plain run, and an empty one is none', () => {
    expect(splitMarked('Your plan is ready')).toEqual([{ text: 'Your plan is ready', lit: false }]);
    expect(splitMarked('')).toEqual([]);
  });

  test('read out, the marks are gone and the words are whole', () => {
    expect(plainOf('That is [25 minutes] a week')).toBe('That is 25 minutes a week');
    expect(plainOf('Your plan is ready')).toBe('Your plan is ready');
  });

  test('a fourth line at the full size steps the headline down; three do not', () => {
    expect(stepsDown(3, 3)).toBe(false);
    expect(stepsDown(4, 3)).toBe(true);
    expect(stepsDown(1, 3)).toBe(false);
  });
});
