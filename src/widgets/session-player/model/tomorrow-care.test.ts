import { describe, expect, test } from 'bun:test';

import { quickTimes, scheduledTomorrow, showFinishCare, tomorrowMode } from './tomorrow-care';

const today = new Date(2026, 11, 31, 19, 45).getTime();
const morning = new Date(2027, 0, 1, 7, 12).getTime();

describe('the end of a session', () => {
  test('only a real finish with at least one move can mark today or offer tomorrow', () => {
    const actual = { early: false, preview: false, moves: 1 };
    expect(showFinishCare(actual)).toBe(true);
    expect(showFinishCare({ ...actual, moves: 0 })).toBe(false);
    expect(showFinishCare({ ...actual, preview: true })).toBe(false);
    expect(showFinishCare({ ...actual, early: true })).toBe(false);
  });

  test('quick times include the chosen minute, even at the edges of a local date', () => {
    expect(quickTimes(420)).toEqual([390, 420, 450]);
    expect(quickTimes(432)).toEqual([402, 432, 462]);
    for (const chosen of [0, 12, 29, 30, 1409, 1410, 1439]) {
      const options = quickTimes(chosen);
      expect(options).toContain(chosen);
      expect(options.every((option) => option >= 0 && option < 1440)).toBe(true);
    }
  });

  test('a pending notification counts only for tomorrow in local time', () => {
    expect(scheduledTomorrow(null, today)).toBeNull();
    expect(scheduledTomorrow(today + 60_000, today)).toBeNull();
    expect(scheduledTomorrow(morning, today)).toBe(432);
    expect(scheduledTomorrow(new Date(2027, 0, 1).getTime(), today)).toBe(0);
    expect(scheduledTomorrow(new Date(2027, 0, 2).getTime(), today)).toBeNull();
  });

  test('permission and a recorded intent alone never show a scheduled reminder', () => {
    const granted = { permission: 'granted', pendingAt: morning } as const;
    expect(tomorrowMode(null, true, false, today)).toBe('checking');
    expect(tomorrowMode({ ...granted, permission: 'blocked' }, true, true, today)).toBe('settings');
    expect(tomorrowMode({ ...granted, permission: 'blocked' }, false, false, today)).toBe('off');
    expect(tomorrowMode({ ...granted, permission: 'blocked' }, false, true, today)).toBe('settings');
    expect(tomorrowMode({ ...granted, permission: 'ask' }, true, false, today)).toBe('choose');
    expect(tomorrowMode({ ...granted, pendingAt: null }, true, false, today)).toBe('choose');
    expect(tomorrowMode(granted, true, false, today)).toBe('scheduled');
    expect(tomorrowMode(granted, true, true, today)).toBe('choose');
    expect(tomorrowMode(granted, false, false, today)).toBe('off');
    expect(tomorrowMode(granted, false, true, today)).toBe('choose');
  });
});
