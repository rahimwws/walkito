import { expect, test } from 'bun:test';

import type { ExerciseStep } from '@/shared/config';

import { book, coachFrame, frameAt, guides, isMirrored, stageArt, type CoachInput } from './geometry';

const art = (id: string): ExerciseStep[] =>
  book.exercises[id].steps.map((step) => ({
    image: step.step,
    role: 'move',
    cueKey: step.cueKey as ExerciseStep['cueKey'],
    sha256: step.sha256,
  }));

test('only registered cues with ready art can reach the stage, including replay', () => {
  let visible = 0;
  let hidden = 0;
  for (const [id, entry] of Object.entries(book.exercises)) {
    const images = art(id);
    entry.steps.forEach((step, i) => {
      const scene = stageArt(id, i, 'move', images, false, [0, 1]);
      if (step.status === 'ready') {
        visible++;
        expect(scene?.step).toBe(step);
        expect(scene?.image).toBe(i + 1);
        expect(!!scene?.atlas).toBe(step.motion.type === 'rig');
        expect(stageArt(id, i, 'move', images, true, [0, 1])?.atlas).toBeNull();
        expect(stageArt(id, i, 'move', images, true, [0, 1])?.sheet).toBeNull();
        expect(stageArt(id, i, 'pose', images, false, [0, 1])?.atlas).toBeNull();
      } else {
        hidden++;
        expect(scene).toBeNull();
        expect(stageArt(id, i, 'pose', images, false)).toBeNull();
      }
    });
  }
  expect([visible, hidden]).toEqual([93, 0]);
});

test('one changed illustration disables its marks and the entire rig, not unrelated stills', () => {
  const id = 'heel_raise_plain';
  const images = art(id);
  images[2].sha256 = 'new drawing';
  expect(stageArt(id, 2, 'down', images, false, [0, 1])).toBeNull();
  expect(stageArt(id, 1, 'up', images, false, [0, 1])?.atlas).toBeNull();
  expect(stageArt(id, 0, 'pose', images, false)?.sheet).toBeNull();
  images[0].cueKey = images[1].cueKey;
  expect(stageArt(id, 0, 'pose', images, false)).toBeNull();
  images[1].image = null;
  expect(stageArt(id, 1, 'up', images, false)).toBeNull();
});

test('a still primes the next motion at its registered start, not the previous endpoint', () => {
  for (const [id, entry] of Object.entries(book.exercises)) {
    const images = art(id);
    entry.steps.forEach((step, index) => {
      if (step.status !== 'ready') return;
      const next = entry.steps[index + 1]?.motion;
      const scene = stageArt(id, index, 'pose', images, false);
      expect(scene?.standby).toBe(next?.type === 'rig' ? next.frames[0] : 0);
      expect(stageArt(id, index, 'pose', images, true)?.standby).toBe(0);
    });
  }
  expect(stageArt('foot_roll', 0, 'pose', art('foot_roll'), false)?.standby).toBe(7);
});

test('the slow raise holds the top tile but never an arrow or a reduced-motion atlas', () => {
  const id = 'heel_raise_plain';
  const images = art(id);
  const scene = stageArt(id, 2, 'hold', images, false)!;
  expect(scene.atlas).not.toBeNull();
  expect(scene.step.motion).toMatchObject({ frames: [15, 0] });
  expect(guides(scene.step, 'hold').some((path) => path.strokeWidth === 8)).toBe(false);
  expect(stageArt(id, 2, 'hold', images, true)?.atlas).toBeNull();
  expect(isMirrored(scene.step, 'left')).toBe(true);
  expect(isMirrored(scene.step, 'right')).toBe(false);
});

test('cadence without a dose still indexes a whole-move clock across set boundaries', () => {
  const input: CoachInput = {
    exerciseId: 'heel_raise_towel',
    pose: 0,
    counting: false,
    segment: null,
    artworkSide: 'left',
    moveSeconds: 64,
    cadence: { tempo: { up: 3, hold: 2, down: 3 }, reps: 4 },
    set: 2,
    rep: { rep: 2, phase: 'down' },
  };
  const frame = coachFrame(input);
  expect(frame).toEqual({ index: 2, phase: 'down', window: [45 / 64, 48 / 64], side: 'left' });
  expect(frameAt(46 / 64, ...frame.window!, 15, 0)).toBe(10);
  expect(coachFrame({ ...input, counting: true }).window).toBeNull();
});

test('the opening stretch settles after setup; unpaced recovery is not a timed directional hold', () => {
  const input: CoachInput = {
    exerciseId: 'fascia_stretch',
    pose: 2,
    counting: false,
    segment: null,
    artworkSide: 'right',
    moveSeconds: 60,
    rep: null,
  };
  expect(coachFrame({ ...input, counting: true }).phase).toBe('pose');
  expect(coachFrame(input).phase).toBe('hold');
  expect(coachFrame({ ...input, segment: { kind: 'switch', to: 'left' } })).toEqual({
    phase: 'switch',
    index: 0,
    side: 'left',
    window: null,
  });
  for (const exerciseId of ['foot_roll', 'sole_massage']) {
    const frame = coachFrame({ ...input, exerciseId, rep: { rep: null, phase: 'hold' } });
    expect(frame.phase).toBe('pose');
    expect(frame.window).toBeNull();
    const scene = stageArt(exerciseId, frame.index, frame.phase, art(exerciseId), false);
    expect(scene?.step.art).toBe(`${exerciseId}-2`);
  }
});
