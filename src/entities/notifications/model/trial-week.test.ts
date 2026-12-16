import { describe, expect, test } from 'bun:test';

import {
  clampMinutes,
  planTrialWeek,
  trialMinute,
  trialPushDays,
  type TrialContext,
  type TrialDayFacts,
} from './trial-week';

const WAKE = 7 * 60 + 15;

function day(dayNumber: number, over: Partial<TrialDayFacts> = {}): TrialDayFacts {
  return {
    dayNumber,
    dateKey: `2026-12-${String(4 + dayNumber).padStart(2, '0')}`,
    type: 'session',
    minutes: 5,
    moveName: 'Heel raises',
    newMove: null,
    checkInDays: null,
    ...over,
  };
}

function week(from: number, over: Record<number, Partial<TrialDayFacts>> = {}): TrialDayFacts[] {
  return trialPushDays(from).map((n) => day(n, over[n]));
}

const at = (hour: number, minute: number) => new Date(2026, 11, 5, hour, minute).getTime();

function ctx(over: Partial<TrialContext> = {}): TrialContext {
  return { wakeAt: WAKE, lastSessionAt: null, lastSessionStartedAt: null, override: null, sessionsDone: 1, ...over };
}

describe('trialPushDays', () => {
  test('tomorrow through a week out, never past Day 8', () => {
    expect(trialPushDays(1)).toEqual([2, 3, 4, 5, 6, 7, 8]);
    expect(trialPushDays(4)).toEqual([5, 6, 7, 8]);
    expect(trialPushDays(7)).toEqual([8]);
  });

  test('nothing once the first week is over, or before the plan began', () => {
    expect(trialPushDays(8)).toEqual([]);
    expect(trialPushDays(30)).toEqual([]);
    expect(trialPushDays(0)).toEqual([]);
  });
});

describe('Day 0 purchase with permission, never reopens', () => {
  const pushes = planTrialWeek(
    week(1, { 4: { newMove: 'Ankle rocks' }, 5: { checkInDays: 2 }, 6: { checkInDays: 1 }, 7: { type: 'test', checkInDays: 0 } }),
    ctx({ lastSessionAt: at(16, 5), lastSessionStartedAt: at(16, 0) }),
  );

  test('lays one push on each of days 1 to 7', () => {
    expect(pushes.map((p) => p.dayIndex)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(new Set(pushes.map((p) => p.dateKey)).size).toBe(7);
  });

  test('each day has a different reason', () => {
    const reasons = pushes.map((p) => p.reason);
    expect(new Set(reasons).size).toBe(reasons.length);
    expect(reasons[0]).toBe('ready');
    expect(reasons[1]).toBe('note');
    expect(reasons[2]).toBe('new');
  });

  test('the first Foot Check is told in days, and said outright on the day', () => {
    expect(pushes.find((p) => p.dayNumber === 5)?.reason).toBe('check');
    expect(pushes.find((p) => p.dayNumber === 7)?.reason).toBe('checkToday');
  });

  test('the first three at 23.5 hours after the session, the rest at its time', () => {
    expect(pushes.slice(0, 3).every((p) => p.at === 15 * 60 + 35)).toBe(true);
    const later = pushes.filter((p) => p.dayIndex >= 4 && p.reason !== 'score');
    expect(later.every((p) => p.at === 16 * 60)).toBe(true);
  });

  test('the morning score keeps to her wake time', () => {
    expect(pushes.find((p) => p.reason === 'score')?.at).toBe(WAKE);
  });
});

describe('a session done at 20:10', () => {
  test('the next push is at 19:40 the next day', () => {
    const [first] = planTrialWeek(week(1), ctx({ lastSessionAt: at(20, 10), lastSessionStartedAt: at(20, 5) }));
    expect(first.dayIndex).toBe(1);
    expect(first.at).toBe(19 * 60 + 40);
  });

  test('one finished at 23:00 would land past the quiet hours, so it goes to 19:00', () => {
    const [first] = planTrialWeek(week(1), ctx({ lastSessionAt: at(23, 0) }));
    expect(first.at).toBe(19 * 60);
  });

  test('one finished at 06:00 would land before seven, so it goes to her wake time', () => {
    const [first] = planTrialWeek(week(1), ctx({ lastSessionAt: at(6, 0) }));
    expect(first.at).toBe(WAKE);
  });
});

describe('no session on record', () => {
  test('her wake time plus fifteen minutes, every day', () => {
    const pushes = planTrialWeek(week(1), ctx());
    expect(pushes.every((p) => p.at === WAKE)).toBe(true);
  });

  test('a time she set by hand beats every rule', () => {
    const pushes = planTrialWeek(week(1), ctx({ override: 18 * 60, lastSessionAt: at(16, 5) }));
    expect(pushes.every((p) => p.at === 18 * 60)).toBe(true);
  });
});

describe('what a day can say', () => {
  test('a rest day does not announce a session', () => {
    const pushes = planTrialWeek(week(1, { 2: { type: 'rest', moveName: null } }), ctx());
    expect(pushes[0].dayNumber).toBe(2);
    expect(pushes[0].reason).toBe('rest');
  });

  test('"New today" needs a move she has not done, else the day says something it has not said yet', () => {
    const pushes = planTrialWeek(week(1), ctx());
    const reasons = pushes.map((p) => p.reason);
    expect(reasons).not.toContain('new');
    expect(pushes.find((p) => p.dayNumber === 4)?.reason).toBe('progress');
    const named = reasons.filter((reason) => reason !== 'plain');
    expect(new Set(named).size).toBe(named.length);
  });

  test('no progress line when she has done nothing yet', () => {
    const pushes = planTrialWeek(week(1), ctx({ sessionsDone: 0 }));
    expect(pushes.some((p) => p.reason === 'progress')).toBe(false);
  });

  test('"Two weeks" never appears: a check is only named when one is planned', () => {
    const pushes = planTrialWeek(week(1), ctx());
    expect(pushes.some((p) => p.reason === 'check' || p.reason === 'checkToday')).toBe(false);
  });

  test('re-laid mid-week, the days left keep their own reasons', () => {
    const pushes = planTrialWeek(week(4), ctx({ lastSessionAt: at(9, 0), lastSessionStartedAt: at(8, 55) }));
    expect(pushes.map((p) => p.dayNumber)).toEqual([5, 6, 7, 8]);
    expect(pushes.map((p) => p.dayIndex)).toEqual([4, 5, 6, 7]);
  });
});

describe('clampMinutes and trialMinute', () => {
  test('leaves a time between seven and half past nine alone', () => {
    expect(clampMinutes(12 * 60, WAKE)).toBe(12 * 60);
    expect(clampMinutes(7 * 60, WAKE)).toBe(7 * 60);
    expect(clampMinutes(21 * 60 + 30, WAKE)).toBe(21 * 60 + 30);
  });

  test('before seven goes to her wake time, never earlier than seven', () => {
    expect(clampMinutes(5 * 60, WAKE)).toBe(WAKE);
    expect(clampMinutes(5 * 60, 6 * 60)).toBe(7 * 60);
  });

  test('after half past nine goes to 19:00', () => {
    expect(clampMinutes(21 * 60 + 31, WAKE)).toBe(19 * 60);
  });

  test('never lands in the evening quiet, whatever she set', () => {
    expect(trialMinute(1, 'ready', ctx({ override: 23 * 60 }))).toBeLessThan(21 * 60 + 30);
  });
});
