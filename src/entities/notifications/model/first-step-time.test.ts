import { describe, expect, test } from 'bun:test';

import { firstStepMinutes, firstStepRetimed, minutesOfDay, planReminderMinutes } from './first-step';

const at = (d: number, h: number, min = 0) => new Date(2026, 11, d, h, min, 0, 0).getTime();

describe('firstStepMinutes', () => {
  test('names the moment kept, not the wake time read later', () => {
    expect(firstStepMinutes(at(15, 7, 30), 8 * 60)).toBe(450);
  });
  test('falls back to the wake time when nothing is kept', () => {
    expect(firstStepMinutes(null, 450)).toBe(450);
    expect(firstStepMinutes(Number.NaN, 450)).toBe(450);
  });
});

describe('planReminderMinutes', () => {
  test('skipped wake question: the routine is at 7:30 and the daily session 7:45, each stable', () => {
    expect(firstStepMinutes(at(15, 7, 30), 450)).toBe(450);
    expect(planReminderMinutes(null, null, 450)).toBe(465);
  });
  test('her reminder, then her usual start, win over the quarter hour', () => {
    expect(planReminderMinutes(480, 500, 450)).toBe(480);
    expect(planReminderMinutes(null, 500, 450)).toBe(500);
  });
  test('stays inside one day', () => {
    expect(planReminderMinutes(null, null, 24 * 60 - 5)).toBe(10);
  });
});

describe('firstStepRetimed', () => {
  test('moves an unshown morning to the wake time she gave, on the same day', () => {
    expect(firstStepRetimed(at(15, 7, 30), false, 6 * 60 + 45)).toBe(at(15, 6, 45));
  });
  test('leaves it when already at that time, shown, or not kept', () => {
    expect(firstStepRetimed(at(15, 7, 30), false, 450)).toBeNull();
    expect(firstStepRetimed(at(15, 7, 30), true, 400)).toBeNull();
    expect(firstStepRetimed(null, false, 400)).toBeNull();
  });
  test('minutesOfDay reads local time', () => {
    expect(minutesOfDay(at(15, 7, 45))).toBe(465);
  });
});
