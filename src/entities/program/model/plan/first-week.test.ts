import { describe, expect, test } from 'bun:test';

import { DEFAULT_LEVELS, DAY_TWO_MINUTES, FIRST_TEST_DAY, PLANNABLE_IDS, addDays, buildWeek, type DaysPerWeek, type WeekInput } from './week';

/**
 * The first week of the programme: the first Foot Check waits for Day 5 or
 * the first training day after it, Day 2 is a real short session, and every
 * session of the week carries at most one move she has not done, tagged.
 */

/** A Thursday: programme day 1. */
const START = '2026-09-10';
const WEEK_OF_START = '2026-09-07';

function input(patch: Partial<WeekInput> = {}): WeekInput {
  return {
    weekStart: WEEK_OF_START,
    weekIndex: 1,
    today: START,
    planStart: START,
    goals: [{ type: 'pain_free_mornings', status: 'active', baseline: null, current: null, since: START }],
    daysPerWeek: 5 as DaysPerWeek,
    defaultMinutes: 5,
    eligibility: {
      clips: new Set(PLANNABLE_IDS),
      equipmentMissing: [],
      cantDo: new Set(),
      painLast14: [],
      shortFootStandingSessions: 0,
    },
    levels: { ...DEFAULT_LEVELS },
    lastWeekFeedback: [],
    painLastWeek: [],
    painWeekBefore: [],
    painStart: null,
    previousFocus: null,
    seenBefore: null,
    testDue: addDays(START, FIRST_TEST_DAY - 1),
    firstTest: true,
    doneIds: new Set(['fascia_stretch', 'foot_roll']),
    ...patch,
  };
}

const sessionDays = (plan: ReturnType<typeof buildWeek>) => plan.days.filter((d) => d.type !== 'rest' && d.type !== 'test');

describe('the first Foot Check', () => {
  test('is not on Day 2, 3 or 4', () => {
    const plan = buildWeek(input());
    for (const n of [1, 2, 3, 4]) {
      const day = plan.days.find((d) => d.date === addDays(START, n - 1));
      expect(day?.type).not.toBe('test');
    }
  });

  test('a start on a Monday has it on Friday, Day 5', () => {
    const monday = '2026-09-07';
    const plan = buildWeek(input({ planStart: monday, today: monday, testDue: addDays(monday, 4) }));
    expect(plan.days.filter((d) => d.type === 'test').map((d) => d.date)).toEqual(['2026-09-11']);
  });

  test('a fifth day that is a rest day goes to the next training day', () => {
    // Start on a Wednesday: Day 5 is Sunday, a rest day of the five-day week; the next week's Monday takes it.
    const wednesday = '2026-09-09';
    const thisWeek = buildWeek(input({ planStart: wednesday, today: wednesday, testDue: addDays(wednesday, 4) }));
    expect(thisWeek.days.some((d) => d.type === 'test')).toBe(false);
    const nextWeek = buildWeek(
      input({ planStart: wednesday, today: '2026-09-14', weekStart: '2026-09-14', weekIndex: 2, testDue: addDays(wednesday, 4) }),
    );
    expect(nextWeek.days[0]).toMatchObject({ date: '2026-09-14', type: 'test' });
  });
});

describe('Day 2', () => {
  const plan = buildWeek(input());
  const day2 = plan.days.find((d) => d.date === addDays(START, 1));

  test('is a real session even where the week\'s shape rests', () => {
    // Day 2 here is a Friday-start's Saturday, which the five-day week rests.
    const friday = '2026-09-11';
    const week = buildWeek(input({ planStart: friday, today: friday, testDue: addDays(friday, 4) }));
    const saturday = week.days.find((d) => d.date === '2026-09-12');
    expect(saturday?.type).not.toBe('rest');
    expect(saturday?.exercises.length).toBeGreaterThanOrEqual(2);
    expect(saturday?.minutes).toBeLessThanOrEqual(DAY_TWO_MINUTES);
  });

  test('has exactly one move tagged New today', () => {
    expect(day2?.exercises.filter((e) => e.isNew === true)).toHaveLength(1);
  });

  test('the tagged move is one she has not done', () => {
    const tagged = day2?.exercises.find((e) => e.isNew === true);
    expect(tagged).toBeDefined();
    expect(['fascia_stretch', 'foot_roll']).not.toContain(tagged?.id);
  });

  test('keeps to level two or less, and nothing on one leg for a seated start', () => {
    const seated = buildWeek(input({ eligibility: { ...input().eligibility, seatedOnly: true } }));
    for (const day of sessionDays(seated)) {
      for (const e of day.exercises.filter((x) => x.isNew === true)) {
        expect(e.level).toBeLessThanOrEqual(2);
        expect(['single_leg_hold', 'single_leg_mini_squat', 'step_down']).not.toContain(e.id);
      }
    }
  });
});

describe('later sessions of the first week', () => {
  test('carry at most one New today, never a move already done or planned earlier', () => {
    const plan = buildWeek(input());
    const seen = new Set(['fascia_stretch', 'foot_roll']);
    for (const day of sessionDays(plan)) {
      const fresh = day.exercises.filter((e) => e.isNew === true);
      expect(fresh.length).toBeLessThanOrEqual(1);
      for (const e of fresh) expect(seen.has(e.id)).toBe(false);
      for (const e of day.exercises) seen.add(e.id);
    }
  });

  test('a day after programme day 7 carries no tag', () => {
    const later = buildWeek(input({ weekStart: '2026-09-21', weekIndex: 3, today: '2026-09-21' }));
    expect(later.days.flatMap((d) => d.exercises).some((e) => e.isNew === true)).toBe(false);
  });
});
