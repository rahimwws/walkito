import { expect, test } from 'bun:test';

import { EXERCISE_LIST, exerciseById } from './exercises';
import { libraryDose, playlistOf } from './library-dose';
import { inLibrary } from './library-parts';
import { planMeta } from './plan/catalogue-meta';
import { doseFor } from './plan/dose';
import { doseTimeline, timelineAt, timelineSeconds } from './plan/timeline';

test('the library uses the plan’s own reference dose for plan moves', () => {
  for (const exercise of EXERCISE_LIST) {
    if (exercise.id === 'heel_raise_plain' || exercise.id === 'heel_raise_towel') {
      expect(libraryDose(exercise)).toEqual({ sets: 3, reps: 8, perSide: true, tempo: { up: 3, hold: 2, down: 3 } });
    } else if (planMeta(exercise.id)) expect(libraryDose(exercise)).toEqual(doseFor(exercise.id));
  }
});

test('library-only moves keep their catalogue defaults, not generic per-foot reps', () => {
  expect(libraryDose(exerciseById('breathing_reset'))).toMatchObject({ sets: 1, holdSec: 60, perSide: false });
  expect(libraryDose(exerciseById('towel_scrunch'))).toMatchObject({ sets: 3, reps: 8, holdSec: 5, perSide: true });
  expect(libraryDose(exerciseById('tibialis_raise'))?.perSide).toBe(false);
  expect(libraryDose(exerciseById('barefoot_home'))).toBeNull();
});

test('toe spread counts the lift and presses before the five-second hold, then releases before counting again', () => {
  const dose = libraryDose(exerciseById('toe_spread'))!;
  expect(dose).toMatchObject({ sets: 3, reps: 10, holdSec: 5, perSide: false, tempo: { up: 86 / 30, hold: 5, down: 46 / 30 } });
  const [step] = playlistOf([{ id: 'toe_spread', dose }]);
  expect(step.cadence).toBeUndefined();
  expect(step.seconds).toBe(312);
  const timeline = doseTimeline(dose);
  expect(timeline.map(segment => segment.kind)).toEqual(['work', 'rest', 'work', 'rest', 'work']);
  for (const work of timeline) {
    if (work.kind !== 'work') continue;
    for (let rep = 1; rep <= 10; rep++) {
      const start = work.start + (rep - 1) * 9.4;
      for (const [offset, phase] of [[0, 'up'], [86 / 30, 'hold'], [235 / 30, 'hold'], [236 / 30, 'down'], [9.399, 'down']] as const) {
        expect(timelineAt(timeline, start + offset)?.rep).toMatchObject({ rep, phase });
      }
    }
  }
});

test('all 29 timed library exercises keep their own dose, sides and full duration in one playlist', () => {
  const moves = EXERCISE_LIST.flatMap(exercise => {
    const dose = libraryDose(exercise);
    return dose ? [{ id: exercise.id, dose }] : [];
  });
  const steps = playlistOf(moves);
  expect(steps).toHaveLength(36);
  expect(steps.filter(step => inLibrary(step.exerciseId))).toHaveLength(32);
  for (const [index, step] of steps.entries()) {
    expect(step.exerciseId).toBe(moves[index].id);
    expect(step.dose).toEqual(moves[index].dose);
    expect(step.perSide).toBe(exerciseById(step.exerciseId).perSide);
    const timeline = doseTimeline(step.dose);
    expect(step.seconds).toBe(timelineSeconds(timeline));
    const work = timeline.filter(segment => segment.kind === 'work');
    expect(work).toHaveLength(step.dose.sets * (step.perSide ? 2 : 1));
    for (const [i, set] of work.entries()) {
      expect(set.side).toBe(step.perSide ? i % 2 === 0 ? 'right' : 'left' : null);
      expect(timelineAt(timeline, set.start + set.seconds - 0.01)?.rep?.rep).toBe(step.dose.reps ?? null);
    }
  }
  const raise = steps.find(step => step.exerciseId === 'heel_raise_plain')!;
  expect(raise.cadence).toEqual({ reps: 8, sets: 3, tempo: { up: 3, hold: 2, down: 3 } });
  expect(raise.seconds).toBe(429);
  expect(doseTimeline(raise.dose).map(part => part.kind)).toEqual(['work', 'switch', 'work', 'rest', 'work', 'switch', 'work', 'rest', 'work', 'switch', 'work']);
  for (const id of ['big_toe_lift', 'calf_stretch_bent', 'eyes_closed_stand']) expect(doseFor(id).perSide).toBe(false);
  expect(doseFor('foot_roll').perSide).toBe(true);
});

test('pogo counts advance every 400 ms on both sides of a real rest', () => {
  const segments = doseTimeline(libraryDose(exerciseById('pogo_hops'))!);
  expect(segments.map(({ kind, seconds }) => [kind, seconds])).toEqual([['work', 4], ['rest', 15], ['work', 4]]);
  for (const start of [0, 19]) {
    for (let n = 0; n < 10; n++) {
      expect(timelineAt(segments, start + n * 0.4)?.rep?.rep).toBe(n + 1);
      expect(timelineAt(segments, start + n * 0.4 + 0.399)?.rep?.rep).toBe(n + 1);
    }
  }
});
