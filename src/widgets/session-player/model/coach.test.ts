import { describe, expect, test } from 'bun:test';

import { coachStepIndex, demonstrationPose, introSide, poseAt, sidePrompt, strokeAt } from './coach';
import { COUNT_IN_FROM } from './count-in';
import { sideAt, sideSwitchAt } from './tempo';

describe('illustrated coach', () => {
  test('the intro names the prescribed feet, not the first side shown by the player', () => {
    expect(introSide({ fixedSide: 'left' })).toBe('left');
    expect(introSide({ fixedSide: 'right' })).toBe('right');
    expect(sideAt(0, 120).side).toBe('right');
    expect(introSide({ perSide: true })).toBe('both');
    expect(introSide({ perSide: false })).toBeNull();
    expect(introSide()).toBeNull();
  });

  test('the picture and cue use the three written steps, then stay on the hold', () => {
    expect([3, 2, 1, null, null].map((value) => coachStepIndex(3, value, null))).toEqual([0, 1, 2, 2, 2]);
    expect(coachStepIndex(0, 1, null)).toBe(0);
    expect(coachStepIndex(1, null, 'up')).toBe(0);
  });

  test('only a prescribed phase changes the picture during work', () => {
    const phases = ['up', 'hold', 'down', 'break', 'hold', 'relax'] as const;
    expect(phases.map((phase) => coachStepIndex(3, null, phase))).toEqual([1, 2, 0, 0, 2, 0]);
  });

  test('one setup or replay, ending at the final pose instead of looping over work time', () => {
    const times = [0, 839, 840, 1000, 1840, 2000, 3000, 60000];
    expect(times.map((ms) => demonstrationPose(ms, 2, true))).toEqual([0, 0, 0.25, 0.5, 0.75, 1, 1, 1]);
    expect(times.map((ms) => demonstrationPose(ms, 2, false))).toEqual([0, 0, 0, 0.5, 0.5, 1, 1, 1]);
  });
  test('the seated stretch settles and changes feet without extending the minute', () => {
    const signal = (elapsed: number) => {
      const side = sideAt(elapsed, 60);
      return sidePrompt(side.side, elapsed - sideSwitchAt(60), side.secondsLeft, null, undefined, COUNT_IN_FROM);
    };
    expect([0, 2, 29, 30, 59].map((s) => poseAt(s, null, null))).toEqual([1, 1, 1, 1, 1]);
    expect(signal(26)).toBeNull();
    expect(signal(27)).toBe('nextLeft');
    expect(signal(30)).toBe('switchLeft');
    expect(signal(33)).toBeNull();
    expect(sideAt(30, 60)).toEqual({ side: 'left', secondsLeft: 30, last: true });
  });

  test('the heel follows the prescribed rise, hold and descent, also inside a later set', () => {
    const tempo = { up: 3, hold: 2, down: 3 };
    const work = {
      kind: 'work' as const, start: 95, seconds: 80, set: 2, sets: 3, side: 'left' as const,
      reps: 10, repSec: 3, tempo, holdSec: null,
    };
    for (const [at, value] of [[0, 0], [1.5, 0.5], [3, 1], [4, 1], [5, 1], [6.5, 0.5], [8, 0]]) {
      expect(strokeAt(at, tempo)).toBeCloseTo(value);
      expect(poseAt(work.start + at, work, null)).toBeCloseTo(value);
    }
  });

  test('relaxation uses the timed hold, not an independent animation loop', () => {
    const work = {
      kind: 'work' as const, start: 0, seconds: 56, set: 1, sets: 3, side: 'right' as const,
      reps: 8, repSec: 3, tempo: null, holdSec: 5,
    };
    expect([0, 4, 5, 6, 7].map((s) => poseAt(s, work, null))).toEqual([1, 1, 0, 0, 1]);
    expect(poseAt(5, { kind: 'switch', start: 0, seconds: 5, set: 1, sets: 3, to: 'left' }, null)).toBe(0);
  });
});
