import { expect, test } from 'bun:test';

import { trialChange, trialMorning } from './trial-return';

test('a returning trial shows the most recent actual reading, never an intake from before purchase', () => {
  const readings = [{ day: 3, value: 4 }, { day: 5, value: 0 }, { day: 8, value: 1 }];
  const when = (day: number) => day * 100;
  expect(trialMorning(readings, when, 301, 400)).toBeNull();
  expect(trialMorning(readings, when, 301, 500)).toEqual({ at: 500, score: 0 });
  expect(trialMorning(readings, () => undefined, 0, 999)).toBeNull();
  expect(trialMorning([], when, 0, 999)).toBeNull();
});

test('a trial does not imply a change to a session, or invent a test', () => {
  expect(trialChange({ type: 'strength', reason: null, exercises: [] })).toEqual({ kind: 'planned' });
  expect(trialChange({ type: 'strength', reason: 'short-sleep', exercises: [] })).toEqual({ kind: 'adjusted', reason: 'short-sleep' });
  expect(trialChange({ type: 'rest', reason: null, exercises: [] })).toEqual({ kind: 'rest' });
  expect(trialChange({ type: 'test', reason: null, exercises: [] })).toEqual({ kind: 'test' });
});
