import { describe, expect, test } from 'bun:test';

import { NAME_MAX, keptName, typedName } from './name';

describe('her name', () => {
  test('letters, spaces, hyphens and apostrophes are kept, in any alphabet', () => {
    expect(typedName('Anne-Marie')).toBe('Anne-Marie');
    expect(typedName("O'Neil")).toBe("O'Neil");
    expect(typedName('O’Neil')).toBe('O’Neil');
    expect(typedName('Мария')).toBe('Мария');
    expect(typedName('José')).toBe('José');
  });

  test('anything else is ignored as it is typed', () => {
    expect(typedName('Ma7ria!')).toBe('Maria');
    expect(typedName('<b>Ana</b>')).toBe('bAnab');
    expect(typedName('1234')).toBe('');
  });

  test('no leading space while typing, none at either end once kept', () => {
    expect(typedName('  Ana')).toBe('Ana');
    expect(typedName('Ana ')).toBe('Ana ');
    expect(keptName('  Ana  ')).toBe('Ana');
    expect(keptName('   ')).toBe('');
  });

  test('at most 24 characters', () => {
    expect(Array.from(typedName('a'.repeat(40))).length).toBe(NAME_MAX);
  });
});
