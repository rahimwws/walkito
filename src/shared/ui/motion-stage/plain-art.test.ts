import { expect, test } from 'bun:test';

import type { ExerciseStep } from '@/shared/config';
import { sideRole, thumbnailFocus } from '@/shared/lib/exercise-motion';

import { book, guides, plainArt, selectStep, stageArt } from './geometry';

function illustrations(id: string): ExerciseStep[] {
  return [1, 2, 3].map((number) => {
    const entry = book.exercises[id];
    const pose = entry.steps.find((s) => s.art === `${id}-${number}`)!;
    return {
      image: number,
      role: 'move',
      cueKey: entry.steps[number - 1].cueKey as ExerciseStep['cueKey'],
      sha256: pose.sha256,
    };
  });
}

test('every withheld cue shows its own original drawing, never proposed registration, marks or a rig', () => {
  let total = 0;
  for (const [id, entry] of Object.entries(book.exercises)) {
    const steps = illustrations(id);
    for (const [index, step] of entry.steps.entries()) {
      const original = step.status;
      try {
        for (const status of ['review', 'redraw'] as const) {
          step.status = status;
          total++;
          expect(stageArt(id, index, 'move', steps, false, [0, 1])).toBeNull();
          expect(selectStep(id, index, 'move', true)).toBe(status === 'review' ? step : null);
          const still = plainArt(id, index, 'move', steps, 'right')!;
          expect(still.image).toBe(index + 1);
          expect(still.top + still.zoom).toBeGreaterThanOrEqual(1);
          expect(still.left + still.zoom).toBeGreaterThanOrEqual(1);
          if (id === 'foot_roll') {
            expect(still.mirror).toBe(true);
            expect(still.zoom).toBeGreaterThan(2);
          }
        }
      } finally {
        step.status = original;
      }
    }
    expect(plainArt(id, 0, 'rest', steps, 'left')).toBeNull();
  }
  expect(total).toBe(93 * 2);
});

test('a replacement comes through without stale positioning, crop or motion', () => {
  const steps = illustrations('foot_roll');
  steps[0] = { ...steps[0], image: 26, sha256: 'changed', drawnSide: 'right' };
  expect(plainArt('foot_roll', 0, 'pose', steps, 'right')).toEqual({
    image: 26, zoom: 1, top: 0, left: 0, mirror: false,
  });
});

test('pending registrations block guides and sheets, while a conflicting illustration can be withheld alone', () => {
  const steps = illustrations('foot_roll');
  steps[0] = { ...steps[0], registrationPending: true };
  expect(stageArt('foot_roll', 0, 'pose', steps, false)).toBeNull();
  expect(stageArt('foot_roll', 1, 'move', steps, false, [0, 1])?.sheet).toBeNull();
  expect(plainArt('foot_roll', 0, 'pose', steps, null)?.image).toBe(1);
  steps[0] = { ...steps[0], image: null };
  expect(plainArt('foot_roll', 0, 'pose', steps, null)).toBeNull();
  expect(plainArt('foot_roll', 1, 'pose', steps, null)?.image).toBe(2);
});

test('the count-in keeps setup, with no direction, even on a resumed descent', () => {
  for (const [id, entry] of Object.entries(book.exercises)) {
    const setup = selectStep(id, 2, 'setup');
    if (setup) {
      expect(setup).toBe(entry.steps[0]);
      expect(guides(setup, 'setup').some((path) => path.strokeWidth === 8)).toBe(false);
    }
    expect(plainArt(id, 2, 'setup', illustrations(id), 'left')?.image).toBe(1);
    const focus = thumbnailFocus(id)!;
    expect(focus.x).toBeGreaterThan(0);
    expect(focus.y).toBeGreaterThan(0);
    expect(focus.x).toBeLessThan(1);
    expect(focus.y).toBeLessThan(1);
    expect(focus.zoom).toBeGreaterThanOrEqual(1);
  }
  expect(sideRole('balance_pillow')).toBe('support');
  expect(sideRole('single_leg_hold')).toBe('support');
  expect(sideRole('hip_abduction')).toBe('leg');
  expect(sideRole('foot_roll')).toBe('foot');
});

test('the knee arrow stops at the knee, the wall anchor stays up and closed eyes are not support bars', () => {
  const knee = book.exercises.knee_to_wall.steps[1].marks.find((mark) => mark.kind === 'arrow')!;
  expect(knee.path[0][0]).toBeLessThan(knee.path[1][0]);
  expect(knee.path[1][0]).toBeLessThan(280);
  const plain = book.exercises.heel_raise_plain.steps;
  for (const step of plain) expect(step.marks).toContainEqual(plain[0].marks[1]);
  for (const pose of [book.exercises.eyes_closed_stand.steps[1], book.exercises.toe_spread.steps[0]]) {
    expect(pose.marks.every((mark) => mark.kind === 'point')).toBe(true);
  }
});
