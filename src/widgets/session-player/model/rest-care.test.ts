import { afterEach, expect, test } from 'bun:test';

import { logFor, sessions, todayDayNumber, writeLog } from '@/entities/program';

import { releaseCue } from './release-cue';
import { completedBeforeResume, keepStoppedWork } from './rest-care';
import { clearResume, readResume, writeResume } from './session-resume';

const key = 'test:rest-care';
const ids = ['fascia_stretch', 'foot_roll', 'hip_abduction'];
const start = new Date();
const day = todayDayNumber(start.getTime());
const before = logFor(day);

afterEach(() => {
  clearResume(key);
  writeLog(day, {
    sessionEndedEarly: before?.sessionEndedEarly ?? false,
    exercisesDone: before?.exercisesDone ?? [],
    libraryDone: before?.libraryDone,
    painMorning: before?.painMorning ?? null,
  });
});

test('stopping during setup clears the saved place but creates no workout or pain score', () => {
  const recorded = sessions();
  writeResume(key, ids, { step: 0, fraction: 0.3, skipped: [] }, start);
  const paused = readResume(key, ids, start);
  expect(paused?.fraction).toBe(0.3);
  const done = completedBeforeResume(paused, ids);
  expect(done.size).toBe(0);
  keepStoppedWork(key, done, start.getTime());
  expect(readResume(key, ids, start)).toBeNull();
  expect(sessions()).toEqual(recorded);
  const log = logFor(day)!;
  expect(log.sessionEndedEarly).toBe(true);
  expect(log.sessionCompleted).toBe(before?.sessionCompleted ?? false);
  expect(log.painMorning).toBe(before?.painMorning ?? null);
  expect(log.libraryDone).toBe(before?.libraryDone);
  expect(log.completedAt).toBe(before?.completedAt);
  expect(log.exercisesDone).toEqual(before?.exercisesDone ?? []);
});

test('a legacy pause counts only finished moves before the playhead, never skipped or current work', () => {
  const place = { step: 2, fraction: 0.99, skipped: ['foot_roll'] };
  expect([...completedBeforeResume(place, ids)]).toEqual(['fascia_stretch']);
  expect(completedBeforeResume(null, ids).size).toBe(0);
});

test('a day already earned by a morning check or a library session stays earned', () => {
  writeLog(day, { painMorning: 4, libraryDone: true });
  keepStoppedWork(key, new Set(), start.getTime());
  expect(logFor(day)).toMatchObject({ painMorning: 4, libraryDone: true, sessionEndedEarly: true });
});

test('only a finished library move earns care on a pain stop, without completing a session', () => {
  const recorded = sessions();
  writeLog(day, { libraryDone: false });
  keepStoppedWork(key, new Set(), start.getTime(), true);
  expect(logFor(day)?.libraryDone).toBe(false);
  keepStoppedWork(key, new Set(['fascia_stretch']), start.getTime());
  expect(logFor(day)?.libraryDone).toBe(false);
  keepStoppedWork(key, new Set(['fascia_stretch']), start.getTime(), true);
  expect(logFor(day)?.libraryDone).toBe(true);
  expect(logFor(day)?.sessionCompleted).toBe(before?.sessionCompleted ?? false);
  expect(logFor(day)?.painMorning).toBe(before?.painMorning ?? null);
  expect(sessions()).toEqual(recorded);
});

test('a replay or a swap keeps the real exercise, even after pausing and reopening', () => {
  const previous = ['toe_spread', 'fascia_stretch'];
  writeLog(day, { exercisesDone: previous });
  const recorded = sessions();
  writeResume(key, ids, {
    step: 1, fraction: 0.25, skipped: [], completed: ['fascia_stretch', 'sole_massage'],
  }, start);
  const done = completedBeforeResume(readResume(key, ids, start), ids);
  keepStoppedWork(key, done, start.getTime());
  expect(logFor(day)?.exercisesDone).toEqual([...previous, 'sole_massage']);
  expect(sessions()).toEqual(recorded);
  expect(readResume(key, ids, start)).toBeNull();
});

test('detaches the native cue even if pause fails, so a pending seek cannot restart it', () => {
  const calls: string[] = [];
  releaseCue({
    pause() {
      calls.push('pause');
      throw new Error('interrupted');
    },
    release() {
      calls.push('release');
    },
  });
  expect(calls).toEqual(['pause', 'release']);
  expect(() => releaseCue(null)).not.toThrow();
});
