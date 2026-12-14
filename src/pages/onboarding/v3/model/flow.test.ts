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
  test('with a sore heel, the morning number is asked', () => {
    expect(stepAfter(V3_STEPS, at('pain'), true, sore)).toBe(at('morningPain'));
    expect(stepAfter(V3_STEPS, at('morningPain'), true, sore)).toBe(at('role'));
  });

  test('with nothing sore it is stepped over, forward and back', () => {
    expect(stepAfter(V3_STEPS, at('pain'), true, fine)).toBe(at('role'));
    expect(stepAfter(V3_STEPS, at('role'), false, fine)).toBe(at('pain'));
  });

  test('nothing before the first screen, nothing after the last', () => {
    expect(stepAfter(V3_STEPS, 0, false, sore)).toBeNull();
    expect(stepAfter(V3_STEPS, V3_STEPS.length - 1, true, sore)).toBeNull();
  });

  test('two skipped steps side by side are both stepped over', () => {
    const steps: V3Step[] = [
      { key: 'goals', kind: 'choice', chapter: 'start' },
      { key: 'pain', kind: 'choice', chapter: 'you', skipWhen: () => true },
      { key: 'morningPain', kind: 'choice', chapter: 'you', skipWhen: () => true },
      { key: 'role', kind: 'choice', chapter: 'you' },
    ];
    expect(stepAfter(steps, 0, true, {})).toBe(3);
    expect(stepAfter(steps, 3, false, {})).toBe(0);
  });
});

describe('the header\'s path', () => {
  test('four bars on the main path', () => {
    expect(progressOf(V3_STEPS, at('goals'), sore).chapters).toHaveLength(4);
  });

  test('on the first screen of a two-screen chapter its bar shows a quarter, and the rest have not started', () => {
    const { chapters } = progressOf(V3_STEPS, at('goals'), sore);
    expect(chapters[0]).toBeCloseTo(0.5 / 2);
    expect(chapters.slice(1)).toEqual([0, 0, 0]);
  });

  test('on a chapter\'s last screen its bar is full, and it stays full', () => {
    expect(progressOf(V3_STEPS, at('safety'), sore).chapters[0]).toBe(1);
    expect(progressOf(V3_STEPS, at('pain'), sore).chapters.slice(0, 2)).toEqual([1, 1]);
  });

  test('a chapter with fewer screens for this person fills sooner', () => {
    expect(progressOf(V3_STEPS, at('pain'), fine).chapters[2]).toBeCloseTo(0.5 / 2);
    expect(progressOf(V3_STEPS, at('pain'), sore).chapters[2]).toBeCloseTo(0.5 / 3);
  });

  test('on the last screen all four bars are full', () => {
    const last = progressOf(V3_STEPS, V3_STEPS.length - 1, sore);
    expect(last.chapters).toEqual([1, 1, 1, 1]);
    expect(last.value).toBe(1);
    expect(last.at).toBe(last.of);
  });
});

describe('a return to the flow', () => {
  test('lands on the step it was left on, by key', () => {
    expect(landingIndex(V3_STEPS, 'safety', sore)).toBe(at('safety'));
  });

  test('a step that no longer applies lands on the next that does', () => {
    expect(landingIndex(V3_STEPS, 'first-session', { ...sore, 'first-session': 'done' })).toBe(at('pain'));
  });

  test('a key this table does not have, or the first screen, lands nowhere', () => {
    expect(landingIndex(V3_STEPS, 'planMinutes', sore)).toBeNull();
    expect(landingIndex(V3_STEPS, 'goals', sore)).toBeNull();
  });
});

describe('whether an answer is enough to go on', () => {
  test('the pain map and a single choice are optional here, the rest write their own', () => {
    const step = (key: string) => V3_STEPS[at(key)];
    expect(answered(step('pain'), {})).toBe(true);
    expect(answered(step('role'), {})).toBe(true);
    expect(answered(step('safety'), {})).toBe(true);
    expect(answered(step('goals'), {})).toBe(true);
  });
});
