import { describe, expect, test } from 'bun:test';

import { answered, landingIndex, progressOf, stepAfter } from './flow';
import { V3_CHAPTERS, V3_SEED, V3_STEPS, hurts, type V3Answers, type V3Step } from './steps';

const at = (key: string) => V3_STEPS.findIndex((step) => step.key === key);
const sore: V3Answers = { ...V3_SEED, pain: ['heel'] };
const fine: V3Answers = { ...V3_SEED, pain: ['none'] };

describe('the v3 step table', () => {
  test('every key is there once: a key is the saved place and the analytics step', () => {
    const keys = V3_STEPS.map((step) => step.key);
    expect(new Set(keys).size).toBe(keys.length);
  });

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
    expect(stepAfter(V3_STEPS, at('safety'), true, sore)).toBe(at('planDays'));
  });

  test('with nothing sore they are stepped over, forward and back', () => {
    expect(stepAfter(V3_STEPS, at('pain'), true, fine)).toBe(at('planDays'));
    expect(stepAfter(V3_STEPS, at('planDays'), false, fine)).toBe(at('pain'));
  });

  test('nothing before the first screen, nothing after the last', () => {
    expect(stepAfter(V3_STEPS, 0, false, sore)).toBeNull();
    expect(stepAfter(V3_STEPS, V3_STEPS.length - 1, true, sore)).toBeNull();
  });

  test('two skipped steps side by side are both stepped over', () => {
    const steps: V3Step[] = [
      { key: 'a', kind: 'choice', chapter: 'you' },
      { key: 'b', kind: 'choice', chapter: 'you', skipWhen: () => true },
      { key: 'c', kind: 'choice', chapter: 'you', skipWhen: () => true },
      { key: 'd', kind: 'choice', chapter: 'you' },
    ];
    expect(stepAfter(steps, 0, true, {})).toBe(3);
    expect(stepAfter(steps, 3, false, {})).toBe(0);
  });
});

describe('progress', () => {
  test('empty on the first screen, full on the last, whatever was skipped', () => {
    for (const answers of [sore, fine]) {
      expect(progressOf(V3_STEPS, 0, answers).value).toBe(0);
      const last = progressOf(V3_STEPS, V3_STEPS.length - 1, answers);
      expect(last.value).toBe(1);
      expect(last.chapters.every((chapter) => chapter === 1)).toBe(true);
      expect(last.at).toBe(last.of);
    }
  });

  test('only the steps this person will see are counted', () => {
    expect(progressOf(V3_STEPS, 0, sore).of).toBe(V3_STEPS.length);
    expect(progressOf(V3_STEPS, 0, fine).of).toBe(V3_STEPS.length - 4);
    // The same screen, counted without the four she never sees.
    expect(progressOf(V3_STEPS, at('planDays'), sore)).toMatchObject({ at: 8, of: 15 });
    expect(progressOf(V3_STEPS, at('planDays'), fine)).toMatchObject({ at: 4, of: 11 });
  });

  test('the bar is full on the last screen that draws it, not only on a bare ending', () => {
    for (const answers of [sore, fine]) {
      const barred = V3_STEPS.map((step, i) => ({ step, i })).filter(({ step }) => step.bare !== true);
      const first = progressOf(V3_STEPS, barred[0].i, answers);
      expect(first.value).toBeGreaterThan(0);
      const last = progressOf(V3_STEPS, barred[barred.length - 1].i, answers);
      expect(last.value).toBe(1);
      expect(last.chapters.every((chapter) => chapter === 1)).toBe(true);
    }
  });

  test('it never goes back on the way forward, and grows with every screen that draws it', () => {
    for (const answers of [sore, fine]) {
      let index: number | null = 0;
      let before = -1;
      while (index != null) {
        const now = progressOf(V3_STEPS, index, answers).value;
        if (V3_STEPS[index].bare === true) expect(now).toBeGreaterThanOrEqual(Math.max(before, 0));
        else expect(now).toBeGreaterThan(before);
        before = now;
        index = stepAfter(V3_STEPS, index, true, answers);
      }
    }
  });

  test('a chapter with nothing for this person has no segment', () => {
    const steps: V3Step[] = [
      { key: 'a', kind: 'choice', chapter: 'you' },
      { key: 'b', kind: 'choice', chapter: 'feet', skipWhen: () => true },
      { key: 'c', kind: 'choice', chapter: 'plan' },
    ];
    expect(progressOf(steps, 0, {}).chapters).toEqual([1, 0]);
    expect(progressOf(steps, 2, {}).chapters).toEqual([1, 1]);
  });

  test('a screen reached by a link although it is skipped still has a place', () => {
    const shown = progressOf(V3_STEPS, at('side'), fine);
    expect(shown.at).toBeGreaterThan(1);
    expect(shown.value).toBeGreaterThan(0);
    expect(shown.value).toBeLessThan(1);
  });
});

describe('a return to the flow', () => {
  test('lands on the step it was left on', () => {
    expect(landingIndex(V3_STEPS, 'equipment', sore)).toBe(at('equipment'));
  });

  test('or on the next one, when that step no longer applies', () => {
    expect(landingIndex(V3_STEPS, 'duration', fine)).toBe(at('planDays'));
  });

  test('a step this table does not have, or the first screen, starts over', () => {
    expect(landingIndex(V3_STEPS, 'contract', sore)).toBeNull();
    expect(landingIndex(V3_STEPS, 'welcome', sore)).toBeNull();
  });
});

describe('enough to go on', () => {
  const step = (key: string) => V3_STEPS[at(key)];

  test('a choice needs an answer; the seeded ones have it on arrival', () => {
    expect(answered(step('role'), V3_SEED)).toBe(false);
    expect(answered(step('role'), { ...V3_SEED, role: ['walking'] })).toBe(true);
    expect(answered(step('planDays'), V3_SEED)).toBe(true);
  });

  test('"nothing hurts" is an answer', () => {
    expect(answered(step('pain'), V3_SEED)).toBe(false);
    expect(answered(step('pain'), fine)).toBe(true);
  });

  test('the name is never needed', () => {
    expect(answered(step('name'), V3_SEED)).toBe(true);
  });
});
