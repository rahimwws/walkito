import { describe, expect, test } from 'bun:test';

import { LANGUAGES, translatorFor } from '@/shared/lib/i18n';

import { PLAN_REVIEW, personalPlanOf } from './personal-plan';

const empty = { name: '', freeDays: null, goals: [], settings: null, done: false, resting: false } as const;

describe('the personal offer before the terms', () => {
  test('only an eligible week gets the free-week explanation', () => {
    expect(personalPlanOf({ ...empty, freeDays: 7 }).next).toBe('personalOffer.week');
    for (const freeDays of [null, 0, 3, 14, Number.NaN]) {
      expect(personalPlanOf({ ...empty, freeDays }).next).toBe('personalOffer.prices');
    }
  });

  test('missing data does not become a name, a walking goal or a schedule', () => {
    const plan = personalPlanOf(empty);
    expect(plan.name).toBeNull();
    expect(plan.goal).toBeNull();
    expect(plan.target).toBeNull();
    for (const name of ['  ', 'x'.repeat(200), 'someone@example.org']) {
      expect(personalPlanOf({ ...empty, name }).name).toBeNull();
    }
  });

  test('echoes the chosen goal and current weekly settings, not a choice between several goals', () => {
    const plan = personalPlanOf({ ...empty, name: '  Ира  М. ', goals: ['runs'], settings: { daysPerWeek: 3, defaultMinutes: 10 } });
    expect(plan.name).toBe('Ира');
    expect(plan.goal).toBe('story.goals.runs');
    expect(plan.target).toEqual({ days: 3, minutes: 10 });
    expect(personalPlanOf({ ...empty, goals: ['walk', 'runs'] }).goal).toBeNull();
    expect(personalPlanOf({ ...empty, goals: ['toString'] }).goal).toBeNull();
  });

  test('Day 1 is separate from ongoing free mornings, and rest takes priority over a session', () => {
    expect(personalPlanOf(empty).free).toBe('personalOffer.freeStart');
    expect(personalPlanOf({ ...empty, safety: ['none'] }).free).toBe('personalOffer.freeStart');
    expect(personalPlanOf({ ...empty, done: true }).free).toBe('personalOffer.freeMornings');
    for (const done of [false, true]) {
      expect(personalPlanOf({ ...empty, done, resting: true }).free).toBe('personalOffer.freeRest');
      expect(personalPlanOf({ ...empty, done, safety: ['fall'] }).free).toBe('personalOffer.freeRest');
    }
  });

  test('the single public review stays attached to its author and in the original language', () => {
    expect(PLAN_REVIEW).toEqual({ author: 'Kolodi', quote: 'story.reviews.kolodi' });
    const original = translatorFor('en')(PLAN_REVIEW.quote);
    expect(original).toContain('daily plan');
    for (const language of LANGUAGES) expect(translatorFor(language)(PLAN_REVIEW.quote)).toBe(original);
  });
});
