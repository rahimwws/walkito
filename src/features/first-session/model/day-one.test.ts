import { afterAll, beforeEach, describe, expect, mock, test } from 'bun:test';

import { kv } from '@/shared/lib/storage';

let asked = false;
const finishFreeStart = mock(() => true);
mock.module('@/entities/purchase', () => ({ askForPlans: () => {}, useLookingAround: () => false, finishFreeStart }));
mock.module('@/entities/session', () => ({
  dropDayOneAsk: () => {
    asked = false;
  },
  requestDayOneStart: () => {
    asked = true;
  },
}));

const { doseFor, logFor, playlistOf, writeLog, programState, recordSession, sessions, setProgramState, startProgram, todayKey } = await import('@/entities/program');
const { answerLockedPlanTap, dayOneDone, dayOneRun, dayOneWentWell, finishDayOne, planSessionsLocked, startFirstSession } = await import('./day-one');

const KEYS = ['plan/settings', 'plan/weeks', 'plan/sessions', 'plan/goals', 'plan/prefs', 'plan/outcome', 'plan/step-down', 'plan/test-not-before'];
const saved = { state: programState(), kv: new Map(KEYS.map((key) => [key, kv.getString(key)])) };

const BLANK_LOG = { sessionCompleted: false, sessionEndedEarly: false, exercisesDone: [], completedAt: undefined };
const savedLog = logFor(1);

beforeEach(() => {
  for (const key of KEYS) kv.remove(key);
  startProgram({ planLength: 84, progressionOffset: 0, focus: 'foot' });
  writeLog(1, BLANK_LOG);
});

afterAll(() => {
  for (const [key, value] of saved.kv) {
    if (value == null) kv.remove(key);
    else kv.set(key, value);
  }
  setProgramState(saved.state);
  writeLog(1, savedLog ?? BLANK_LOG);
});

describe('finishDayOne files only what was done', () => {
  test('a chosen dose is the free first session, with its own time, tempo and progress record', () => {
    const steps = playlistOf([{ id: 'heel_raise_plain', dose: doseFor('heel_raise_plain') }]);
    const run = startFirstSession(steps, Math.round(steps[0].seconds / 60), true);
    expect(finishFreeStart).toHaveBeenCalledTimes(1);
    expect(run.steps).toEqual(steps);
    expect(run.day.minutes).toBe(5);
    expect(finishDayOne(run, [steps[0].exerciseId])).toBe(false);
    expect(dayOneDone()).toBe(false);
    expect(finishDayOne(run)).toBe(true);
    expect(dayOneDone()).toBe(true);
    expect(sessions()[0]).toMatchObject({ minutes: 5, exercises: [{ id: 'heel_raise_plain', status: 'done' }] });
  });
  test('both moves done: one plan session, on record', () => {
    const run = dayOneRun();
    expect(finishDayOne(run, [])).toBe(true);
    const all = sessions();
    expect(all).toHaveLength(1);
    expect(all[0].source).toBe('plan');
    expect(all[0].exercises.map((e) => e.status)).toEqual(['done', 'done']);
  });

  test('a skipped low-impact replacement does not erase a later completed one', () => {
    const step = { exerciseId: 'heel_raise_double', seconds: 20, perSide: false };
    const run = startFirstSession([step, step], 1, true);
    expect(finishDayOne(run, ['heel_raise_double'])).toBe(true);
    expect(sessions()[0].exercises.map(({ id, status }) => [id, status])).toEqual([
      ['heel_raise_double', 'skipped'], ['heel_raise_double', 'done'],
    ]);
  });

  test('one move skipped: filed, the skipped one as skipped', () => {
    const run = dayOneRun();
    expect(finishDayOne(run, [run.steps[1].exerciseId])).toBe(true);
    expect(sessions()[0].exercises.map((e) => e.status)).toEqual(['done', 'skipped']);
    expect(sessions()[0].minutes).toBe(1);
  });

  test('every move skipped, or a pain stop before the first: nothing filed, Day 1 stays ahead', () => {
    const run = dayOneRun();
    expect(finishDayOne(run, run.steps.map((s) => s.exerciseId))).toBe(false);
    expect(sessions()).toHaveLength(0);
    expect(dayOneDone()).toBe(false);
  });

  test('a second finish files no second session', () => {
    const run = dayOneRun();
    finishDayOne(run, []);
    finishDayOne(run, []);
    expect(sessions()).toHaveLength(1);
  });

  test('a run that crosses midnight is filed under the day it opened on', () => {
    const run = dayOneRun();
    const tomorrow = Date.now() + 26 * 3_600_000;
    finishDayOne(run, [], tomorrow);
    expect(sessions()[0].date).toBe(todayKey());
  });
});

describe('the free first session is not taken by other sessions', () => {
  const library = {
    date: todayKey(),
    source: 'library' as const,
    minutes: 5,
    exercises: [],
    feedback: null,
    inSessionPain: null,
    completedAt: Date.now(),
  };

  test('a free routine on record leaves Day 1 ahead and unlocked', () => {
    recordSession(library);
    expect(sessions()).toHaveLength(1);
    expect(dayOneDone()).toBe(false);
    expect(planSessionsLocked(true)).toBe(false);
    expect(dayOneWentWell()).toBe(false);
  });

  test('once Day 1 is filed, looking around locks the plan', () => {
    finishDayOne(dayOneRun(), []);
    expect(dayOneDone()).toBe(true);
    expect(planSessionsLocked(true)).toBe(true);
    expect(planSessionsLocked(false)).toBe(false);
    expect(dayOneWentWell()).toBe(true);
  });

  test('a locked tap before Day 1 asks for Day 1, not the plans', () => {
    asked = false;
    answerLockedPlanTap('session');
    expect(asked).toBe(true);
  });
});
