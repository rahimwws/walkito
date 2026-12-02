import { describe, expect, test } from 'bun:test';

import { answered, landingIndex, progressOf, stepAfter } from './flow';
import { V3_CHAPTERS, V3_SEED, V3_STEPS, hurts, type V3Answers, type V3Step } from './steps';

const at = (key: string) => V3_STEPS.findIndex((step) => step.key === key);
const sore: V3Answers = { ...V3_SEED, pain: ['heel'], role: ['walking'] };
const fine: V3Answers = { ...V3_SEED, pain: ['none'], role: ['walking'] };

describe('the v3 step table', () => {
  test('the chapters come in order, each in one run', () => {
    const order = V3_STEPS.map((step) => V3_CHAPTERS.indexOf(step.chapter));
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });

  test('the first and the last screen are for everybody', () => {
    expect(V3_STEPS[0].skipWhen).toBeUndefined();
    expect(V3_STEPS[V3_STEPS.length - 1].skipWhen).toBeUndefined();
  });

  test('it hurts once a zone is marked, and "nothing" is not a zone', () => {
    expect(hurts({})).toBe(false);
    expect(hurts(fine)).toBe(false);
    expect(hurts(sore)).toBe(true);
  });
});

describe('moving through the flow', () => {
  test('with a sore heel, every question about it is asked', () => {
    expect(stepAfter(V3_STEPS, at('pain'), true, sore)).toBe(at('side'));
    expect(stepAfter(V3_STEPS, at('morningPain'), true, sore)).toBe(at('starting-point'));
  });

  test('with nothing sore they are stepped over, forward and back', () => {
    expect(stepAfter(V3_STEPS, at('pain'), true, fine)).toBe(at('starting-point'));
    expect(stepAfter(V3_STEPS, at('starting-point'), false, fine)).toBe(at('pain'));
    expect(stepAfter(V3_STEPS, at('starting-point'), true, fine)).toBe(at('proof-research'));
  });

  test('nothing before the first screen, nothing after the last', () => {
    expect(stepAfter(V3_STEPS, 0, false, sore)).toBeNull();
    expect(stepAfter(V3_STEPS, V3_STEPS.length - 1, true, sore)).toBeNull();
  });

  test('two skipped steps side by side are both stepped over', () => {
    const steps: V3Step[] = [
      { key: 'welcome', kind: 'choice', chapter: 'hurts' },
      { key: 'pain', kind: 'choice', chapter: 'hurts', skipWhen: () => true },
      { key: 'side', kind: 'choice', chapter: 'hurts', skipWhen: () => true },
      { key: 'duration', kind: 'choice', chapter: 'hurts' },
    ];
    expect(stepAfter(steps, 0, true, {})).toBe(3);
    expect(stepAfter(steps, 3, false, {})).toBe(0);
  });
});

describe('the header\'s path', () => {
  test('four bars on the main path, none on the welcome', () => {
    expect(progressOf(V3_STEPS, at('pain'), sore).chapters).toHaveLength(4);
  });

  test('on the chapter\'s screen i of n a bar shows (i - 0.5) / n, and the next chapter has not started', () => {
    const { chapters } = progressOf(V3_STEPS, at('pain'), sore);
    expect(chapters[0]).toBeCloseTo(0.5 / 4);
    expect(chapters.slice(1)).toEqual([0, 0, 0]);
    expect(progressOf(V3_STEPS, at('side'), sore).chapters[0]).toBeCloseTo(1.5 / 4);
  });

  test('on the chapter\'s last screen its bar is full, and it stays full', () => {
    expect(progressOf(V3_STEPS, at('starting-point'), sore).chapters[0]).toBe(1);
    expect(progressOf(V3_STEPS, at('duration'), sore).chapters.slice(0, 2)).toEqual([1, 0.5 / 4]);
  });

  test('a chapter with one screen for this person fills at once', () => {
    const { chapters } = progressOf(V3_STEPS, at('starting-point'), fine);
    expect(chapters[0]).toBe(1);
    expect(progressOf(V3_STEPS, at('proof-research'), fine).chapters.slice(0, 2)).toEqual([1, 1]);
  });

  test('on the last screen all four bars are full', () => {
    const last = progressOf(V3_STEPS, V3_STEPS.length - 1, sore);
    expect(last.chapters).toEqual([1, 1, 1, 1]);
    expect(last.value).toBe(1);
    expect(last.at).toBe(last.of);
  });

  test('the loader draws the header, so its bar counts: 7 of 8 in the last chapter', () => {
    const { chapters } = progressOf(V3_STEPS, at('building'), sore);
    expect(chapters[3]).toBeGreaterThan(0.8);
    expect(chapters[3]).toBeLessThan(1);
  });
});

describe('a return to the flow', () => {
  test('lands on the step it was left on, by key', () => {
    expect(landingIndex(V3_STEPS, 'safety', sore)).toBe(at('safety'));
  });

  test('a step that no longer applies lands on the next that does', () => {
    expect(landingIndex(V3_STEPS, 'safety', fine)).toBe(at('proof-research'));
  });

  test('a key this table does not have, or the first screen, lands nowhere', () => {
    expect(landingIndex(V3_STEPS, 'planMinutes', sore)).toBeNull();
    expect(landingIndex(V3_STEPS, 'welcome', sore)).toBeNull();
  });
});

describe('whether an answer is enough to go on', () => {
  test('the pain map and a single choice need a selection; a multi-select writes its own', () => {
    const step = (key: string) => V3_STEPS[at(key)];
    expect(answered(step('pain'), {})).toBe(false);
    expect(answered(step('pain'), { pain: ['heel'] })).toBe(true);
    expect(answered(step('role'), {})).toBe(false);
    expect(answered(step('safety'), {})).toBe(true);
    expect(answered(step('name'), {})).toBe(true);
  });
});
