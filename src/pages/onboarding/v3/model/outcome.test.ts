import { describe, expect, test } from 'bun:test';

import { outcomeOf, reminderFrom, wakeGiven } from './outcome';
import { V3_SEED, type V3Answers } from './steps';

/** A walker with a sore right heel, as she would answer the minimal path. */
const HEEL: V3Answers = {
  ...V3_SEED,
  role: ['walking'],
  pain: ['heel'],
  side: ['right'],
  duration: ['months'],
  morningPain: '6',
  safety: ['none'],
  planDays: ['days3'],
  planMinutes: ['min10'],
  equipment: ['towel', 'ball'],
  wake: '390',
  name: '  Anna ',
};

describe('answers to intake', () => {
  test('her answers are kept under the classic keys', () => {
    const { intake } = outcomeOf(HEEL, 1000);
    expect(intake.pain).toEqual(['heel']);
    expect(intake.side).toBe('right');
    expect(intake.role).toBe('walking');
    expect(intake.painDuration).toBe('months');
    expect(intake.morningPain).toBe(6);
    expect(intake.safety).toEqual(['none']);
    expect(intake.completedAt).toBe(1000);
  });

  test('zones become complaints: an arch is a foot', () => {
    expect(outcomeOf({ ...HEEL, pain: ['arch', 'heel'] }).intake.pain).toEqual(['foot', 'heel']);
  });

  test('nothing hurts: no side, no number logged for this morning', () => {
    const out = outcomeOf({ ...V3_SEED, role: ['walking'], pain: ['none'] });
    expect(out.intake.pain).toEqual(['none']);
    expect(out.intake.side).toBeNull();
    expect(out.morning).toBeNull();
    expect(out.bilateral).toBe(false);
  });

  test('a question v3 does not ask stays unset', () => {
    const { intake, settings } = outcomeOf(HEEL);
    expect(intake.goal).toBeNull();
    expect(intake.load).toBeNull();
    expect(intake.habit).toBeNull();
    expect(intake.miniTest).toBeNull();
    expect(settings.toeWork).toBeUndefined();
    expect(settings.footType).toBeUndefined();
  });

  test('the name is trimmed, and empty when she gave none', () => {
    expect(outcomeOf(HEEL).name).toBe('Anna');
    expect(outcomeOf({ ...HEEL, name: '   ' }).name).toBe('');
    expect(outcomeOf(V3_SEED).name).toBe('');
  });

  test('this morning\'s number goes to today\'s check-in with the zones', () => {
    expect(outcomeOf(HEEL).morning).toEqual({ score: 6, zones: ['heel'] });
  });

  test('both sides switches the comparison of one leg with the other off', () => {
    expect(outcomeOf({ ...HEEL, side: ['both'] }).bilateral).toBe(true);
  });
});

describe('answers to the plan', () => {
  test('days, minutes and what is at home, as answered', () => {
    const { settings } = outcomeOf(HEEL);
    expect(settings.daysPerWeek).toBe(3);
    expect(settings.defaultMinutes).toBe(10);
    expect(settings.equipmentMissing).toContain('step');
    expect(settings.equipmentMissing).toContain('band');
    expect(settings.equipmentMissing).not.toContain('towel');
    expect(settings.equipmentMissing).not.toContain('ball');
  });

  test('untouched, the time picks are the recommended middle', () => {
    const { settings } = outcomeOf({ ...V3_SEED, pain: ['none'] });
    expect(settings.daysPerWeek).toBe(5);
    expect(settings.defaultMinutes).toBe(5);
  });

  test('nothing at home: every piece of kit is missing', () => {
    const { settings } = outcomeOf({ ...HEEL, equipment: ['none'] });
    expect(settings.equipmentMissing?.length).toBeGreaterThanOrEqual(5);
  });

  test('a heel plan leans on the foot; a calf plan on the calf', () => {
    expect(outcomeOf(HEEL).plan.focus).toBe('foot');
    expect(outcomeOf({ ...HEEL, pain: ['calf'] }).plan.focus).toBe('calf');
  });

  test('a red flag keeps its safe start: week one seated and a step lighter', () => {
    const out = outcomeOf({ ...HEEL, safety: ['fall'] });
    expect(out.settings.seatedStart).toBe(true);
    expect(out.plan.progressionOffset).toBe(-1);
    expect(outcomeOf(HEEL).settings.seatedStart).toBeUndefined();
    expect(outcomeOf(HEEL).plan.progressionOffset).toBe(0);
  });

  test('numb feet keep hops and eyes-closed balance out, without a seated start', () => {
    const { settings } = outcomeOf({ ...HEEL, safety: ['numb'] });
    expect(settings.protectFeet).toBe(true);
    expect(settings.seatedStart).toBeUndefined();
  });

  test('a pain only weeks old starts a step lighter', () => {
    expect(outcomeOf({ ...HEEL, duration: ['weeks'] }).plan.progressionOffset).toBe(-1);
  });

  test('somebody already running regularly gets the six-week pacing, anyone else twelve', () => {
    const runner = outcomeOf({ ...HEEL, role: ['running'], runner: ['regular'] });
    expect(runner.planWeeks).toBe(6);
    expect(runner.plan.planLength).toBe(42);
    expect(runner.story.kind).toBe('runner');
    expect(outcomeOf(HEEL).planWeeks).toBe(12);
    expect(outcomeOf(HEEL).plan.planLength).toBe(84);
    expect(outcomeOf(HEEL).story.kind).toBe('desk');
    expect(outcomeOf({ ...HEEL, role: ['feet'] }).story.kind).toBe('feet');
  });

  test('the move in the flow is a taste, not Day 1: the story says she moved, and nothing is filed as done', () => {
    expect(outcomeOf({ ...HEEL, firstMove: 'done' }).story.moved).toBe(true);
    expect(outcomeOf({ ...HEEL, firstMove: ['done'] }).story.moved).toBe(true);
    expect(outcomeOf(HEEL).story.moved).toBe(false);
  });
});

describe('the reminder follows the wake time she gave', () => {
  test('a quarter of an hour after she gets up', () => {
    expect(wakeGiven(HEEL)).toBe(390);
    expect(reminderFrom(HEEL)).toBe(405);
    const out = outcomeOf(HEEL);
    expect(out.wake).toBe(390);
    expect(out.reminder).toBe(405);
    expect(out.settings.reminderMinutes).toBe(405);
  });

  test('a different wake time moves it', () => {
    expect(outcomeOf({ ...HEEL, wake: '540' }).settings.reminderMinutes).toBe(555);
  });

  test('past midnight it wraps into the next day', () => {
    expect(reminderFrom({ wake: '1430' })).toBe(5);
  });

  test('tied to another moment of her day, when v3 asks for one', () => {
    expect(reminderFrom({ wake: '390', habit: ['wake'] })).toBe(390);
    expect(reminderFrom({ wake: '390', habit: ['coffee'] })).toBe(420);
    expect(reminderFrom({ wake: '390', habit: ['bed'] })).toBe(21 * 60 + 30);
  });

  test('no wake time given: nothing is written over the plan\'s own default', () => {
    for (const answers of [V3_SEED, { wake: '' }, { wake: 'soon' }, { wake: '1440' }, { wake: '-5' }, { wake: '6.5' }] as V3Answers[]) {
      expect(wakeGiven(answers)).toBeNull();
      expect(reminderFrom(answers)).toBeNull();
      expect(outcomeOf(answers).settings.reminderMinutes).toBeUndefined();
    }
  });
});
