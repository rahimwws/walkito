import { describe, expect, test } from 'bun:test';

import { equipmentEnd } from './equipment';

describe('the equipment button', () => {
  test('nothing ticked is "none of these", written as [none]', () => {
    expect(equipmentEnd([])).toEqual({ answer: ['none'], none: true });
  });

  test('something ticked goes on with it', () => {
    expect(equipmentEnd(['towel', 'pillow'])).toEqual({ answer: ['towel', 'pillow'], none: false });
  });

  test('a stray none among others does not survive', () => {
    expect(equipmentEnd(['none', 'band'])).toEqual({ answer: ['band'], none: false });
    expect(equipmentEnd(['none'])).toEqual({ answer: ['none'], none: true });
  });
});
