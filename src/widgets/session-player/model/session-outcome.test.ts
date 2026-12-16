import { afterAll, beforeEach, describe, expect, test } from 'bun:test';

import { completePlanSession, logFor, programState, sessions, setProgramState, startProgram, toDateKey, writeLog } from '@/entities/program';
import { kv } from '@/shared/lib/storage';

import { clearResume, placeIn, readResume, writeResume } from './session-resume';

const KEYS = ['plan/settings', 'plan/weeks', 'plan/sessions', 'plan/goals', 'plan/prefs', 'plan/outcome', 'plan/step-down', 'plan/test-not-before'];
const saved = { state: programState(), kv: new Map(KEYS.map((key) => [key, kv.getString(key)])) };
const savedLog = logFor(1);
const blank = { sessionCompleted: false, sessionEndedEarly: false, exercisesDone: [], completedAt: undefined };

beforeEach(() => {
  for (const key of KEYS) kv.remove(key);
  startProgram({ planLength: 84, progressionOffset: 0, focus: 'foot' });
  writeLog(1, blank);
});

afterAll(() => {
  for (const [key, value] of saved.kv) {
    if (value == null) kv.remove(key);
    else kv.set(key, value);
  }
  setProgramState(saved.state);
  writeLog(1, savedLog ?? blank);
  clearResume('plan:test');
});

describe('a plan session with every move passed over is not a completion', () => {
  const base = { date: toDateKey(new Date()), source: 'plan' as const, minutes: 10, exerciseIds: ['a', 'b'] };

  test('files nothing and leaves the day open', () => {
    expect(completePlanSession({ ...base, skippedIds: ['a', 'b'] })).toBeNull();
    expect(sessions()).toHaveLength(0);
  });

  test('one move done is a session, the other recorded as skipped', () => {
    const record = completePlanSession({ ...base, skippedIds: ['b'] });
    expect(record?.exercises.map((e) => e.status)).toEqual(['done', 'skipped']);
  });
});

describe('a place kept across a relaunch', () => {
  const NOON = new Date(2026, 11, 14, 12, 0);

  test('survives, with what was skipped, and is gone once cleared', () => {
    writeResume('plan:test', ['a', 'b', 'c'], { step: 1, fraction: 0.5, skipped: ['a'] }, NOON);
    expect(readResume('plan:test', ['a', 'b', 'c'], NOON)).toEqual({ step: 1, fraction: 0.5, skipped: ['a'] });
    clearResume('plan:test');
    expect(readResume('plan:test', ['a', 'b', 'c'], NOON)).toBeNull();
  });

  test('a place on the last move, nearly done, never reads as finished', () => {
    expect(placeIn({ ids: ['a', 'b'], step: 1, fraction: 1 }, ['a', 'b'])).toEqual({ step: 1, fraction: 0.99 });
  });

  test('a corrupt or hostile record is no place', () => {
    kv.set('session/resume/plan:test', JSON.stringify({ date: '2026-12-14', ids: ['a'], step: -1, fraction: 'x' }));
    expect(readResume('plan:test', ['a'], NOON)).toBeNull();
    kv.set('session/resume/plan:test', '{');
    expect(readResume('plan:test', ['a'], NOON)).toBeNull();
  });
});
