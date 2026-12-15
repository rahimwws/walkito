import { describe, expect, test } from 'bun:test';

import { LANGUAGES, translatorFor } from '@/shared/lib/i18n';

import { freeStartOf, heroOf, type HeroFacts } from './hero';

const first: HeroFacts = {
  entitled: false,
  sessionCount: 0,
  resumable: false,
  planOff: false,
  firstStepsToday: false,
  sessionToday: false,
};
const decline = { state: 'pending', looking: true, gentle: false, hero: heroOf(first) } as const;
const hidden = { quiet: false, start: false, ask: false };

describe('Today after Not now', () => {
  test('only a first free session gets the handoff; dismissing the question keeps the same start', () => {
    expect(freeStartOf(decline)).toEqual({ quiet: true, start: true, ask: true });
    expect(freeStartOf({ ...decline, state: 'quiet' })).toEqual({ quiet: true, start: true, ask: false });
    expect(freeStartOf({ ...decline, gentle: true })).toEqual({ quiet: true, start: false, ask: false });
  });

  test('neither a store response without a skip nor a subscriber or lapsed account is a new decline', () => {
    expect(freeStartOf({ ...decline, state: null })).toEqual(hidden);
    expect(freeStartOf({ ...decline, looking: false })).toEqual(hidden);
    const plan = heroOf({ ...first, entitled: true, sessionCount: 1 });
    expect(plan).toBe('plan');
    expect(freeStartOf({ ...decline, looking: false, hero: plan })).toEqual(hidden);
  });

  test('a pause, a logged day and an earlier first session all keep their real action without another offer', () => {
    for (const [facts, expected] of [
      [{ resumable: true }, 'resume'],
      [{ sessionCount: 1, sessionToday: true }, 'done'],
      [{ sessionCount: 1, afterFirstDay: true }, 'firstSteps'],
      [{ firstStepsToday: true, sessionToday: true }, 'done'],
    ] as const) {
      const hero = heroOf({ ...first, ...facts });
      expect(hero).toBe(expected);
      expect(freeStartOf({ ...decline, hero })).toEqual({ quiet: true, start: false, ask: false });
      expect(freeStartOf({ ...decline, hero, state: 'quiet' })).toEqual({ quiet: true, start: false, ask: false });
    }
  });

  test('next morning without Day 1 keeps the free first steps, and a partial run can still resume', () => {
    const morning = { ...first, afterFirstDay: true, afterRating: true };
    expect(heroOf(morning)).toBe('firstSteps');
    expect(heroOf({ ...morning, resumable: true })).toBe('resume');
    expect(freeStartOf({ ...decline, state: null, hero: heroOf(morning) })).toEqual(hidden);
  });

  test('the localized action names the actual minutes, never a trial period', () => {
    for (const language of LANGUAGES) {
      const t = translatorFor(language);
      const minutes = t('quick.minutes', { count: 2 });
      const label = t('freeStart.start', { minutes });
      expect(label).toContain(minutes);
      if (language === 'en') expect(label).toBe('Start free · 2 min');
    }
  });
});
