import { afterAll, beforeAll, describe, expect, test } from 'bun:test';

import { kv } from '@/shared/lib/storage';

import { importRetestResults, retestResults } from '../program';
import { allLogs, checkInBefore, firstCheckIn, fromDateKey, logPain, programState, setProgramState, startProgram, writeLog } from '../state';
import { completePlanSession } from './finish';
import { lightenNextSession, planDayOn, setPlanSettings, stepDownOwed, testDue, weekPlan } from './store';
import { FIRST_TEST_DAY, addDays } from './week';

/**
 * The first three days through the store: Day 1 filed, Day 2 planned from it,
 * the first test five days in, a score worse than the last making the next
 * session lighter. The store is module state shared with the other files, so
 * this one puts back what it touched.
 */

const HOUR = 3_600_000;
const START = '2026-09-14';
const KEYS = ['plan/settings', 'plan/weeks', 'plan/sessions', 'plan/goals', 'plan/prefs', 'plan/outcome', 'plan/step-down', 'plan/test-not-before'];
const DAYS = [1, 2, 3, 4, 5];
const at = (date: string, hours: number) => fromDateKey(date).getTime() + hours * HOUR;
const BLANK = { sessionCompleted: false, sessionEndedEarly: false, exercisesDone: [], completedAt: undefined };

const saved = {
  logs: new Map(DAYS.map((n) => [n, allLogs()[n]])),
  state: programState(),
  results: retestResults(),
  kv: new Map(KEYS.map((key) => [key, kv.getString(key)])),
};

beforeAll(() => {
  for (const key of KEYS) kv.remove(key);
  importRetestResults([]);
  startProgram({ planLength: 84, progressionOffset: 0, focus: 'foot' }, at(START, 8));
  for (const n of DAYS) writeLog(n, BLANK, at(addDays(START, n - 1), 8));
});

afterAll(() => {
  const logs = allLogs() as Record<number, unknown>;
  for (const [n, log] of saved.logs) {
    if (log == null) delete logs[n];
    else logs[n] = log;
  }
  importRetestResults(saved.results);
  for (const [key, value] of saved.kv) {
    if (value == null) kv.remove(key);
    else kv.set(key, value);
  }
  setProgramState(saved.state);
});

describe('the first Foot Check', () => {
  test('is due on programme day 5, and not before', () => {
    expect(testDue()).toBe(addDays(START, FIRST_TEST_DAY - 1));
  });

  test('is not on Day 1 to Day 4 of the stored week', () => {
    const week = weekPlan(at(START, 9));
    for (let n = 0; n < 4; n += 1) expect(week.days.find((d) => d.date === addDays(START, n))?.type).not.toBe('test');
  });

  test('is on Day 5, a Friday in a five-day week', () => {
    expect(planDayOn(addDays(START, 4), at(START, 9))?.type).toBe('test');
  });
});

describe('Day 2 after Day 1', () => {
  test('is a real session with exactly one new move, none of Day 1’s', () => {
    completePlanSession({
      date: START,
      source: 'plan',
      minutes: 2,
      exerciseIds: ['fascia_stretch', 'foot_roll'],
      now: at(START, 10),
    });
    const day2 = planDayOn(addDays(START, 1), at(START, 10));
    expect(day2?.type).not.toBe('rest');
    expect(day2?.type).not.toBe('test');
    const fresh = day2?.exercises.filter((e) => e.isNew === true) ?? [];
    expect(fresh).toHaveLength(1);
    expect(['fascia_stretch', 'foot_roll']).not.toContain(fresh[0].id);
    expect((day2?.exercises.length ?? 0)).toBeGreaterThanOrEqual(2);
  });
});

describe('the morning score', () => {
  test('the first check-in on file is the first day’s, and today is read against the one before', () => {
    logPain(1, 6, [], at(START, 7));
    logPain(2, 5, [], at(addDays(START, 1), 7));
    expect(firstCheckIn()).toEqual({ day: 1, score: 6 });
    expect(checkInBefore(2)).toEqual({ day: 1, score: 6 });
    expect(checkInBefore(1)).toBeNull();
  });

  test('a worse answer owes one session a step back, and never takes one away', () => {
    kv.remove('plan/step-down');
    expect(stepDownOwed()).toBe(0);
    lightenNextSession();
    expect(stepDownOwed()).toBe(1);
    kv.set('plan/step-down', '2');
    lightenNextSession();
    expect(stepDownOwed()).toBe(2);
  });
});

describe('a Day 2 for a three-day week', () => {
  test('is still a session', () => {
    setPlanSettings({ daysPerWeek: 3 }, at(START, 11));
    const day2 = planDayOn(addDays(START, 1), at(START, 11));
    expect(day2?.type).not.toBe('rest');
  });
});
