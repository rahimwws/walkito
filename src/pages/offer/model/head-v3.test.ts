import { describe, expect, test } from 'bun:test';

import { headKeyV3 } from './head-v3';

describe('the title over the v3 plans', () => {
  test('names where it hurts', () => {
    expect(headKeyV3('heel')).toBe('offer3.head.heel');
    expect(headKeyV3('achilles')).toBe('offer3.head.achilles');
  });

  test('is the general one with no pain, or a value it does not know', () => {
    expect(headKeyV3(undefined)).toBe('offer3.head.general');
    expect(headKeyV3(null)).toBe('offer3.head.general');
    expect(headKeyV3('knee')).toBe('offer3.head.general');
    expect(headKeyV3('toString')).toBe('offer3.head.general');
  });
});
