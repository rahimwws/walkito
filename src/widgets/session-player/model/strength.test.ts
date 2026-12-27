import { afterEach, expect, spyOn, test } from 'bun:test';

import { exerciseById, libraryDose, logFor, playlistOf, todayDayNumber, writeLog } from '@/entities/program';
import { adaptProtocol, PROTOCOLS_BY_ID } from '@/entities/protocols/routines';
import * as analytics from '@/shared/lib/analytics';
import { doseSeconds, doseTimeline, selectedDose, timelineAt, timelineSeconds } from '@/shared/lib/exercise-dose';
import { translatorFor } from '@/shared/lib/i18n';
import { kv } from '@/shared/lib/storage';
import { nextLoad, saveLoad, strengthLabel, strengthWork, type Work } from '@/shared/lib/strength';

import { clearResume, playlistResumeId, readPlaylistResume, writeResume } from './session-resume';
import { latestPain, strengthRun } from './strength';

const step: Work = { id: 'heel_raise_step', reps: 8, pack: 'none' };
const toes: Work = { id: 'tibialis_raise', reps: 10, pack: 'none' };
const strength = (achilles = false) => adaptProtocol(PROTOCOLS_BY_ID.strength, { achilles }).steps;
const alone = (id: string) => libraryDose(exerciseById(id))!;

afterEach(() => {
  for (const key of kv.getAllKeys()) if (key.startsWith('strength/')) kv.remove(key);
});

test('easy, right, hard and hurt change only the move just done; silence holds', () => {
  for (const [feel, reps] of [['easy', 10], ['right', 9], ['hard', 8], ['hurt', 6], [undefined, 8]] as const) {
    expect(nextLoad(step, feel, null)).toEqual({ ...step, reps, lastReps: 8 });
  }
  expect(nextLoad({ ...step, reps: 6 }, 'hurt', 8).reps).toBe(5);
  expect(nextLoad({ ...step, reps: 5 }, 'hurt', 8).reps).toBe(5);
  expect(nextLoad({ ...step, reps: 11 }, 'easy', 4)).toMatchObject({ reps: 12, pack: 'none' });
});

test('only completing 12 starts a backpack cycle, then a heavier one; pain vetoes both increases', () => {
  for (const feel of ['easy', 'right'] as const) {
    for (const id of ['heel_raise_step', 'heel_raise_plain', 'heel_raise_towel', 'split_squat'] as const) {
      const top = { ...step, id, reps: 12 };
      expect(nextLoad(top, feel, 4)).toMatchObject({ reps: 8, pack: 'wear' });
      expect(nextLoad({ ...top, pack: 'wear' }, feel, 4)).toMatchObject({ reps: 8, pack: 'more' });
      expect(nextLoad({ ...top, pack: 'wear' }, feel, 5)).toMatchObject({ reps: 12, pack: 'wear' });
      expect(nextLoad(top, feel, 5)).toMatchObject({ reps: 12, pack: 'none' });
      expect(nextLoad({ ...step, id }, feel, 5).reps).toBe(8);
    }
  }
  expect(nextLoad({ ...step, pack: 'more' }, 'hard', null)).toMatchObject({ reps: 8, pack: 'wear' });
  expect(nextLoad({ ...toes, reps: 14 }, 'easy', null)).toMatchObject({ reps: 15, pack: 'none' });
  expect(nextLoad({ ...toes, reps: 15 }, 'right', null)).toMatchObject({ reps: 15, pack: 'none' });
});

test('skipping the third move keeps the first answer and still asks about the last; replay and double taps count once', () => {
  const run = strengthRun(() => null);
  expect(run.advance(step, false, false)).toBe(step);
  run.answer(step, 'easy');
  run.answer(step, 'hurt');
  expect(alone(step.id).reps).toBe(8);
  expect(run.advance({ ...step }, false, false)).toBeNull();
  expect(run.advance(null, false, false)).toBeNull();
  expect(run.advance({ ...step, id: 'split_squat' }, false, true)).toBeNull();
  expect(run.advance(toes, true, false)).toBe(toes);
  run.answer(toes, 'right');
  expect(alone(step.id).reps).toBe(10);
  expect(alone('split_squat').reps).toBe(8);
  expect(run.changes.map(change => change.reps)).toEqual([10, 11]);
});

test('an ordinary early end or shortened last exercise keeps the earlier completed work', () => {
  for (const early of [true, false]) {
    const run = strengthRun(() => null);
    run.advance(step, false, false);
    run.answer(step, 'easy');
    if (early) run.finish();
    else expect(run.advance(toes, true, true)).toBeNull();
    expect(alone(step.id).reps).toBe(10);
    expect(alone(toes.id).reps).toBe(10);
    expect(run.changes).toEqual([{ ...step, lastReps: 8, reps: 10 }]);
  }
});

test('leaving and resuming a circuit keeps the answer and the shortened move without changing the resume key', () => {
  const run = strengthRun(() => null);
  const original = strength();
  const key = playlistResumeId(original);
  try {
    run.advance(step, false, false);
    run.answer(step, 'easy');
    writeResume(key, original.map(s => s.exerciseId), { step: 2, fraction: 0.4, skipped: [], strength: run.checkpoint(), cutShort: true });
    expect(alone(step.id).reps).toBe(10);
    const point = readPlaylistResume(strength());
    expect(point).toMatchObject({ step: 2, fraction: 0.4, cutShort: true });
    const resumed = strengthRun(() => null, point!.strength);
    expect(resumed.advance({ ...step, id: 'split_squat' }, false, point!.cutShort!)).toBeNull();
    expect(resumed.advance({ ...step, reps: 10 }, false, false)).toBeNull();
    resumed.advance(toes, true, false);
    expect(resumed.changes).toEqual([{ ...step, lastReps: 8, reps: 10 }]);
    expect(alone(step.id).reps).toBe(10);
  } finally {
    clearResume(key);
  }
});

test('a pain stop vetoes increases, including a backpack after resuming, but keeps decreases', () => {
  for (const resumed of [false, true]) {
    const run = strengthRun(() => null);
    const squat = { ...step, id: 'split_squat', reps: 12 } as const;
    run.advance(step, false, false);
    run.answer(step, 'easy');
    run.advance(squat, false, false);
    run.answer(squat, 'right');
    const active = resumed ? strengthRun(() => null, run.checkpoint()) : run;
    active.advance(toes, false, false);
    active.answer(toes, 'hurt');
    active.finish(true);
    expect(alone(step.id).reps).toBe(8);
    expect(alone('split_squat')).toMatchObject({ reps: 12, addWeight: false });
    expect(alone(toes.id).reps).toBe(8);
    expect(active.changes).toEqual([{ ...toes, lastReps: 10, reps: 8 }]);
  }
});

test('a late pain veto withdraws a saved increase only while this run still owns the new dose', () => {
  const tracked = spyOn(analytics, 'track').mockImplementation(() => {});
  try {
    const run = strengthRun(() => null);
    run.advance(step, false, false);
    run.answer(step, 'easy');
    run.advance(toes, false, false);
    run.answer(toes, 'right');
    const saved = run.checkpoint();
    expect(alone(step.id).reps).toBe(10);
    expect(alone(toes.id).reps).toBe(11);
    saveLoad(nextLoad({ ...toes, reps: 11 }, 'hurt', 6));
    const resumed = strengthRun(() => 6, saved);
    resumed.finish();
    expect(alone(step.id).reps).toBe(8);
    expect(alone(toes.id).reps).toBe(9);
    expect(resumed.changes).toEqual([]);
    expect(tracked.mock.calls.map(([event]) => event)).toEqual(['strength_answered', 'strength_answered']);
  } finally {
    tracked.mockRestore();
  }
});

test('expired questions do not reopen, and the last move can be answered once at the finish', () => {
  const run = strengthRun(() => null);
  run.advance(step, false, false);
  run.dismiss();
  run.answer(step, 'easy');
  expect(run.advance(toes, true, false)).toBe(toes);
  expect(run.changes).toEqual([]);
  run.answer(toes, 'easy');
  run.answer(toes, 'hurt');
  expect(run.changes).toEqual([{ ...toes, lastReps: 10, reps: 12 }]);
  expect(alone(step.id).reps).toBe(8);
  expect(alone(toes.id).reps).toBe(12);
});

test('the same saved amount drives the library, overview, player and Achilles substitution', () => {
  const run = strengthRun(() => 4);
  run.advance(step, false, false);
  run.answer(step, 'easy');
  run.advance(toes, true, false);
  run.answer(toes, 'right');
  expect(run.changes.map(load => load.reps)).toEqual([10, 11]);
  expect(strength()[0].dose).toEqual(alone(step.id));
  expect(strength()[0].seconds).toBe(545);
  expect(strengthLabel(translatorFor('ru'), step.id, alone(step.id))).toBe('3 × 10 на ногу, было 8');
  expect(strength(true)[0].dose?.reps).toBe(8);
  saveLoad(nextLoad({ ...step, id: 'heel_raise_plain' }, 'hurt', 6));
  expect(strength(true)[0].dose).toEqual(alone('heel_raise_plain'));
  expect(strength(true)[0].dose?.reps).toBe(6);
  expect(alone('heel_raise_towel').reps).toBe(8);
  expect(playlistOf([{ id: step.id, dose: alone(step.id) }])[0].seconds).toBe(525);
  kv.remove(`strength/${step.id}`);
  expect(alone(step.id)).toEqual(selectedDose(step.id)!);
  kv.set(`strength/${step.id}`, 'bad');
  expect(strength()[0].seconds).toBe(449);
});

test('strength adds 20 seconds only between moves, with feedback only for strength work', () => {
  for (const achilles of [false, true]) {
    const steps = strength(achilles);
    expect(steps.map(s => s.restAfter)).toEqual([20, 20, 20, undefined]);
    const run = strengthRun(() => null);
    for (const [i, move] of steps.entries()) {
      const dose = move.dose!;
      const timeline = doseTimeline(dose, move.restAfter);
      const end = doseSeconds(dose);
      expect(timelineSeconds(timeline)).toBeCloseTo(move.seconds);
      expect(doseTimeline(dose).at(-1)?.kind).toBe('work');
      if (i === steps.length - 1) {
        expect(timeline.at(-1)?.kind).toBe('work');
        break;
      }
      expect(timelineAt(timeline, end - 0.1)?.segment.kind).toBe('work');
      expect(timelineAt(timeline, end)).toMatchObject({ segment: { kind: 'rest', betweenMoves: true }, secondsLeft: 20 });
      const question = run.advance(strengthWork(move.exerciseId, dose), false, false);
      if (move.exerciseId === 'big_toe_press') expect(question).toBeNull();
      else expect(question).toMatchObject({ id: move.exerciseId });
      if (question) run.answer(question, 'easy');
      expect(timelineAt(timeline, end + 19)?.secondsLeft).toBe(1);
      expect(run.changes).toEqual([]);
      run.advance(null, false, false);
    }
  }
  saveLoad(nextLoad(step, 'hard', null));
  expect(strengthLabel(translatorFor('ru'), step.id, alone(step.id))).toBe('3 × 8 на ногу');
});

test('a 12-rep strength circuit keeps warm-ups short and never puts the backpack on them', () => {
  for (const id of ['heel_raise_step', 'split_squat', 'tibialis_raise'] as const) {
    saveLoad({ id, reps: 12, lastReps: 10, pack: id === 'tibialis_raise' ? 'none' : 'wear' });
  }
  expect(strength().map(s => s.dose?.reps)).toEqual([12, 10, 12, 12]);
  expect(strength().reduce((n, s) => n + s.seconds, 0)).toBeCloseTo(1197);
  expect(doseSeconds(alone(step.id))).toBe(621);
  for (const id of ['pre_gym', 'pre_run', 'pre_football'] as const) {
    const squat = adaptProtocol(PROTOCOLS_BY_ID[id], {}).steps[2];
    expect(squat.dose?.reps).toBe(id === 'pre_gym' ? 8 : 5);
    expect(strengthWork(squat.exerciseId, squat.dose)).toBeNull();
    expect(squat.dose?.addWeight).toBeUndefined();
  }
});

test('a late pain reading blocks the pending increase, even after an easy tap; a later zero clears it', () => {
  const day = todayDayNumber();
  const prior = logFor(day);
  const at = Date.now();
  const intake = { completedAt: at - 20 * 86400000, pain: ['heel'], morningPain: 5 };
  try {
    writeLog(day, { painEntries: [], painMorning: null });
    expect(latestPain(intake)).toBe(5);
    const run = strengthRun(() => latestPain(intake));
    const first = { score: 4, at: at - 500 };
    writeLog(day, { painEntries: [first] });
    expect(latestPain(intake)).toBe(4);
    run.advance(step, false, false);
    run.answer(step, 'easy');
    writeLog(day, { painEntries: [first, { score: 6, at, kind: 'flare' }] });
    run.advance(toes, true, false);
    expect(alone(step.id).reps).toBe(8);
    writeLog(day, { painEntries: [{ score: 0, at }] });
    run.answer(toes, 'right');
    expect(alone(toes.id).reps).toBe(11);
  } finally {
    writeLog(day, { painEntries: prior?.painEntries, painMorning: prior?.painMorning ?? null });
  }
});

test('only an actual change gets a second event and hurt carries no feel or numbers', () => {
  const tracked = spyOn(analytics, 'track').mockImplementation(() => {});
  try {
    const run = strengthRun(() => 5);
    run.advance(step, false, false);
    run.answer(step, 'easy');
    run.advance(toes, true, false);
    run.answer(toes, 'hurt');
    run.answer(toes, 'hurt');
    expect(tracked.mock.calls).toEqual([
      ['strength_answered', { exercise: step.id, feedback: 'easy', feel: 'easy' }],
      ['strength_answered', { exercise: toes.id, feedback: 'hard' }],
      ['strength_changed', { exercise: toes.id }],
    ]);
  } finally {
    tracked.mockRestore();
  }
});
