import { describe, expect, test } from 'bun:test';

import { resumeFrom } from '../../model/hold-sequence';
import { canStretch, finishStretch, stretchEntry, stretchFrame } from './first-move';

describe('First Light plantar stretch', () => {
  test('a direct visit cannot bypass the safety check, a high score, a decline or a pain stop', () => {
    const clear = { safety: ['none'], morningPain: '5' };
    expect(canStretch(clear)).toBe(true);
    expect(canStretch({})).toBe(false);
    for (const safety of [[], ['fall'], ['none', 'numb'], ['calf'], ['pop'], ['diabetes']]) {
      expect(canStretch({ safety })).toBe(false);
    }
    expect(canStretch({ ...clear, morningPain: '6' })).toBe(false);
    expect(canStretch({ ...clear, 'hands-on': ['later'] })).toBe(false);
    expect(canStretch({ ...clear, firstMove: 'stopped' })).toBe(false);
    expect(canStretch({ ...clear, motionStopped: 'yes' })).toBe(false);
  });

  test('each 900 ms entry is driven by the same 40 s clock; static art releases between holds and at the finish', () => {
    for (const start of [0, 15000, 30000]) {
      expect(stretchEntry(start)).toBe(0);
      expect(stretchEntry(start + 450)).toBe(0.5);
      expect(stretchEntry(start + 900)).toBe(1);
      expect(stretchEntry(start + 9999)).toBe(1);
      expect(stretchFrame(start)).toMatchObject({ image: 2, secondsLeft: 10, left: 40 - start / 1000 });
      expect(stretchFrame(start + 9999)).toMatchObject({ image: 2, secondsLeft: 1 });
      expect(stretchFrame(start + 10000)).toMatchObject({ image: 0, holding: false });
    }
    expect(stretchFrame(11000)).toMatchObject({ image: 0, secondsLeft: 4, left: 29 });
    expect(stretchFrame(resumeFrom(27500))).toMatchObject({ image: 0, secondsLeft: 5, left: 15 });
    expect(stretchFrame(40000)).toMatchObject({ done: true, image: 0, left: 0 });
  });

  test('the reward reads only completed holds and stopping for pain is private and final', () => {
    expect(finishStretch('skip', 0).patch).toEqual({ firstMove: 'skipped', sampleHolds: '0' });
    for (const [ms, holds] of [[9999, 0], [10000, 1], [24999, 1], [25000, 2], [39999, 2]]) {
      const early = finishStretch('stop', ms);
      const pain = finishStretch('pain', ms);
      expect(early.patch).toEqual({ firstMove: 'tried', sampleHolds: String(holds) });
      expect(pain.patch).toEqual({ firstMove: 'stopped', motionStopped: 'yes', sampleHolds: String(holds) });
      expect(pain.event).toEqual(early.event);
      expect(pain.event).toEqual({ outcome: 'ended_early', holds });
      expect(canStretch({ safety: ['none'], ...pain.patch })).toBe(false);
    }
    expect(finishStretch('elapsed', 40000).patch).toEqual({ firstMove: 'done', sampleHolds: '3' });
  });
});
