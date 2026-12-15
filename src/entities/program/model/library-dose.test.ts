import { expect, test } from 'bun:test';

import { EXERCISE_LIST, exerciseById } from './exercises';
import { libraryDose } from './library-dose';
import { planMeta } from './plan/catalogue-meta';
import { doseFor } from './plan/dose';

test('the library uses the plan’s own reference dose for plan moves', () => {
  for (const exercise of EXERCISE_LIST) {
    if (planMeta(exercise.id)) expect(libraryDose(exercise)).toEqual(doseFor(exercise.id));
  }
});

test('library-only moves keep their catalogue defaults, not generic per-foot reps', () => {
  expect(libraryDose(exerciseById('breathing_reset'))).toMatchObject({ sets: 1, holdSec: 60, perSide: false });
  expect(libraryDose(exerciseById('towel_scrunch'))).toMatchObject({ sets: 3, reps: 8, holdSec: 5, perSide: true });
  expect(libraryDose(exerciseById('tibialis_raise'))?.perSide).toBe(false);
  expect(libraryDose(exerciseById('barefoot_home'))).toBeNull();
});
