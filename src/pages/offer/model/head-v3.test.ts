import { describe, expect, mock, test } from 'bun:test';

import { translatorFor } from '@/shared/lib/i18n';

// The profile slice's index reaches the store and react-native; the head needs one pure helper.
mock.module('@/entities/profile', () => ({
  leadGoal: (goals: readonly string[]) => ['mornings', 'walk', 'shift', 'runs', 'shoes', 'evenings'].find((goal) => goals.includes(goal)) ?? 'walk',
}));
const { headV3 } = await import('./head-v3');

const t = translatorFor('en');
const base = { placement: 'onboarding', boosted: false, name: '', goals: [], next: null, timeLabel: null } as const;

describe('the head over the v3 plans', () => {
  test('onboarding: her name, and her lead goal as what the plan is for', () => {
    const head = headV3({ ...base, name: 'Maria', goals: ['mornings', 'runs'] }, t);
    expect(head.eyebrow).toBe('Maria, your plan is ready');
    expect(head.sub).toBe('Made to work toward easier mornings.');
    expect(head.title).toBeNull();
    expect(head.placement).toBe('onboarding');
  });

  test('onboarding without a name or goals: the plain eyebrow and walking', () => {
    const head = headV3(base, t);
    expect(head.eyebrow).toBe('Your plan is ready');
    expect(head.sub).toBe('Made to work toward walking without a second thought.');
  });

  test('every goal has its own sub, and an unknown one is walking', () => {
    const subs = ['mornings', 'walk', 'shift', 'runs', 'shoes', 'evenings'].map((goal) => headV3({ ...base, goals: [goal] }, t).sub);
    expect(new Set(subs).size).toBe(6);
    expect(headV3({ ...base, goals: ['toString'] }, t).sub).toBe(subs[1]);
  });

  test('after Day 1: tomorrow at her time, with no break inside it', () => {
    const head = headV3(
      { ...base, placement: 'after_day1', name: 'Maria', next: { day: 2, ahead: 1 }, timeLabel: '7:00 AM' },
      t,
    );
    expect(head.eyebrow).toBe('Day 1, done, Maria.');
    expect(head.title).toBe('Keep your plan [going].');
    expect(head.sub).toBe('Day 2 opens tomorrow at 7:00\u00a0AM.');
    expect(head.placement).toBe('after_day1');
  });

  test('after Day 1 with no time, or a later day: the day alone', () => {
    expect(headV3({ ...base, placement: 'after_day1', next: { day: 2, ahead: 1 }, timeLabel: null }, t).sub).toBe('Day 2 is next in your plan.');
    expect(headV3({ ...base, placement: 'after_day1', next: { day: 4, ahead: 3 }, timeLabel: '7:00 AM' }, t).sub).toBe('Day 4 is next in your plan.');
    expect(headV3({ ...base, placement: 'after_day1' }, t).eyebrow).toBe('Day 1, done.');
    expect(headV3({ ...base, placement: 'after_day1' }, t).sub).toBe('Day 2 is next in your plan.');
  });

  test('locked: what the full plan holds', () => {
    const head = headV3({ ...base, placement: 'locked', name: 'Maria' }, t);
    expect(head.eyebrow).toBe('Part of your full plan');
    expect(head.title).toBe('Unlock [every day] of it.');
    expect(head.sub).toBe('Every session, every exercise and your progress checks.');
  });

  test('the comeback price has no eyebrow', () => {
    const head = headV3({ ...base, boosted: true, goals: ['runs'] }, t);
    expect(head.eyebrow).toBeNull();
    expect(head.title).toBe('Walkito, now for [less]');
    expect(head.sub).toBe('Made to work toward longer runs.');
    expect(head.placement).toBe('comeback');
  });
});
