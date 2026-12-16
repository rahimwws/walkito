import { describe, expect, test } from 'bun:test';

import { outcomeOf } from './outcome';

describe('a morning number she did not give', () => {
  test('logs no check-in and records no score', () => {
    const outcome = outcomeOf({ pain: ['heel'], role: ['walking'] });
    expect(outcome.morning).toBeNull();
    expect(outcome.intake.morningPain).toBeNull();
  });
  test('the number she touched is the one logged, a 5 included', () => {
    expect(outcomeOf({ pain: ['heel'], morningPain: '5' }).morning?.score).toBe(5);
  });
  test('nothing hurts: no number whatever is left in the answers', () => {
    expect(outcomeOf({ pain: ['none'], morningPain: '5' }).morning).toBeNull();
  });
});
