import { describe, expect, test } from 'bun:test';

import { FIRST_RETEST_DAYS, dayLabel, retestAt, revealOf } from './reveal';
import { V3_SEED, type V3Answers } from './steps';

const WALKER: V3Answers = { ...V3_SEED, role: ['walking'], day: ['sit8'], pain: ['heel'], side: ['left'], duration: ['months'], safety: ['none'] };

describe('the plan reveal', () => {
  test('a walker at a desk gets twelve weeks of her own minutes and days', () => {
    expect(revealOf({ ...WALKER, planDays: ['days3'], planMinutes: ['min10'] })).toEqual({ kind: 'desk', weeks: 12, minutes: 10, days: 3 });
  });

  test('the defaults stand in for a question not asked', () => {
    expect(revealOf({ role: ['walking'] })).toEqual({ kind: 'desk', weeks: 12, minutes: 5, days: 5 });
  });

  test('the kind follows who she is, and a regular runner has the shorter plan', () => {
    expect(revealOf({ ...WALKER, role: ['feet'] }).kind).toBe('feet');
    const runner = revealOf({ ...WALKER, role: ['running'], runner: ['regular'] });
    expect(runner.kind).toBe('runner');
    expect(runner.weeks).toBe(6);
  });
});

describe('the re-test date', () => {
  test('fifteen days from today', () => {
    const now = Date.UTC(2026, 11, 2, 12);
    expect(FIRST_RETEST_DAYS).toBe(15);
    expect(retestAt(now)).toBe(Date.UTC(2026, 11, 17, 12));
    expect(dayLabel(retestAt(now), 'en')).toContain('17');
  });
});
