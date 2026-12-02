import { describe, expect, test } from 'bun:test';

import { toggleOption } from './select';

describe('choosing an answer', () => {
  test('one of several: a tap replaces the choice, and a second tap keeps it', () => {
    expect(toggleOption([], 'a')).toEqual(['a']);
    expect(toggleOption(['a'], 'b')).toEqual(['b']);
    expect(toggleOption(['a'], 'a')).toEqual(['a']);
  });

  test('any number: a tap adds, a second tap takes away, the order is the order tapped', () => {
    expect(toggleOption(['a'], 'b', { multi: true })).toEqual(['a', 'b']);
    expect(toggleOption(['a', 'b'], 'a', { multi: true })).toEqual(['b']);
  });

  test('"none of these" stands alone, both ways', () => {
    const rules = { multi: true, exclusive: 'none' };
    expect(toggleOption(['a', 'b'], 'none', rules)).toEqual(['none']);
    expect(toggleOption(['none'], 'a', rules)).toEqual(['a']);
    expect(toggleOption(['none'], 'none', rules)).toEqual([]);
  });

  test('a tap past the cap is refused, and the exclusive answer does not count towards it', () => {
    const rules = { multi: true, max: 2, exclusive: 'none' };
    expect(toggleOption(['a', 'b'], 'c', rules)).toBeNull();
    expect(toggleOption(['a', 'b'], 'b', rules)).toEqual(['a']);
    expect(toggleOption(['none'], 'a', rules)).toEqual(['a']);
  });
});
