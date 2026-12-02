import { describe, expect, test } from 'bun:test';

import { daysOf, minutesOf, weeklyMinutes } from './rhythm';

describe('days and minutes', () => {
  test('the sum is days times minutes: the eight totals the screen can say', () => {
    const totals = new Set<number>();
    for (const days of ['days3', 'days5', 'days7'] as const)
      for (const minutes of ['min3', 'min5', 'min10'] as const) totals.add(weeklyMinutes(days, minutes));
    expect([...totals].sort((a, b) => a - b)).toEqual([9, 15, 21, 25, 30, 35, 50, 70]);
  });

  test('the recommendation is 5 days and 5 minutes: 25', () => {
    expect(weeklyMinutes(daysOf({}), minutesOf({}))).toBe(25);
  });

  test('an answer is read as a list or a string, and a value that is not one of the three is the recommendation', () => {
    expect(daysOf({ planDays: ['days7'] })).toBe('days7');
    expect(daysOf({ planDays: 'days3' })).toBe('days3');
    expect(daysOf({ planDays: ['days9'] })).toBe('days5');
    expect(minutesOf({ planMinutes: ['min10'] })).toBe('min10');
    expect(minutesOf({ planMinutes: [] })).toBe('min5');
  });
});
