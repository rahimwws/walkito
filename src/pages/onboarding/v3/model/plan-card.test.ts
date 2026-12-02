import { describe, expect, test } from 'bun:test';

import type { Translate } from '@/shared/lib/i18n';

import { planCardRows, planCardTitle, planCardView, weekOneOf } from './plan-card';
import { V3_SEED, type V3Answers } from './steps';

/** A translator that shows the key and what was put into it. */
const t = ((key: string, args?: Record<string, unknown>) =>
  args == null ? key : `${key}(${Object.entries(args).map(([k, v]) => `${k}=${String(v)}`).join(',')})`) as unknown as Translate;
const ctx = { t, time: (minutes: number) => `T${minutes}` };

const HEEL: V3Answers = {
  ...V3_SEED,
  role: ['walking'],
  pain: ['heel'],
  side: ['left'],
  morningPain: '6',
  duration: ['months'],
  safety: ['none'],
  goals: ['walk', 'mornings'],
  planDays: ['days5'],
  planMinutes: ['min5'],
  wake: '420',
};

describe('the plan card as it is born (starting point)', () => {
  test('where it hurts and this morning, in her words', () => {
    const rows = planCardRows(HEEL, 'start', ctx);
    expect(rows.map((row) => row.key)).toEqual(['where', 'firstSteps']);
    expect(rows[0].value).toBe('onboarding.where.heelLeft');
    expect(rows[1].value).toBe('v3.card.firstStepsValue(score=6)');
  });

  test('nothing hurts: one row, no morning number', () => {
    const rows = planCardRows({ ...HEEL, pain: ['none'] }, 'start', ctx);
    expect(rows).toEqual([{ key: 'where', label: 'v3.card.where', value: 'v3.card.noPain' }]);
  });

  test('a side not given falls back to the complaint alone', () => {
    const { side: _side, ...rest } = HEEL;
    expect(planCardRows(rest, 'start', ctx)[0].value).toBe('onboarding.reflection.painHeel');
  });

  test('the first complaint wins when several were touched', () => {
    expect(planCardRows({ ...HEEL, pain: ['calf', 'heel'], side: ['both'] }, 'start', ctx)[0].value).toBe('onboarding.where.calfBoth');
  });
});

describe('the plan card while it is put together and when it is complete', () => {
  test('five rows, every one her own answer', () => {
    const rows = planCardRows(HEEL, 'building', ctx);
    expect(rows.map((row) => row.key)).toEqual(['where', 'start', 'toward', 'rhythm', 'morning']);
    expect(rows.map((row) => row.value)).toEqual([
      'onboarding.where.heelLeft',
      'v3.card.startStandard',
      'story.goals.mornings',
      'v3.card.rhythmValue(days=onboarding.days.days5,minutes=onboarding.minutes.min5)',
      'v3.card.morningValue(time=T420)',
    ]);
    expect(planCardRows(HEEL, 'reveal', ctx)).toEqual(rows);
  });

  test('the lead goal is the first in list order, not the first picked', () => {
    expect(planCardRows({ ...HEEL, goals: ['evenings', 'mornings'] }, 'reveal', ctx)[2].value).toBe('story.goals.mornings');
    expect(planCardRows({ ...HEEL, goals: ['runs'] }, 'reveal', ctx)[2].value).toBe('story.goals.runs');
  });

  test('days and minutes are the ones she picked', () => {
    const rows = planCardRows({ ...HEEL, planDays: ['days7'], planMinutes: ['min10'] }, 'reveal', ctx);
    expect(rows[3].value).toBe('v3.card.rhythmValue(days=onboarding.days.days7,minutes=onboarding.minutes.min10)');
  });

  test('the morning time is her wake time, 7:00 until she gives one', () => {
    expect(planCardRows({ ...HEEL, wake: '390' }, 'reveal', ctx)[4].value).toBe('v3.card.morningValue(time=T390)');
    const { wake: _wake, ...rest } = HEEL;
    expect(planCardRows(rest, 'reveal', ctx)[4].value).toBe('v3.card.morningValue(time=T420)');
  });

  test('nothing hurts still has all five rows', () => {
    const rows = planCardRows({ ...HEEL, pain: ['none'] }, 'building', ctx);
    expect(rows).toHaveLength(5);
    expect(rows[0].value).toBe('v3.card.noPain');
  });
});

describe('week one', () => {
  test('standard, gentle for a pain of weeks or a new runner, seated for a safety flag', () => {
    expect(weekOneOf(HEEL, t)).toBe('v3.card.startStandard');
    expect(weekOneOf({ ...HEEL, duration: ['weeks'] }, t)).toBe('v3.card.startGentle');
    expect(weekOneOf({ ...HEEL, role: ['running'], runner: ['new'] }, t)).toBe('v3.card.startGentle');
    expect(weekOneOf({ ...HEEL, safety: ['pop'] }, t)).toBe('v3.card.startSeated');
    expect(weekOneOf({ ...HEEL, safety: ['numb'] }, t)).toBe('v3.card.startStandard');
  });
});

describe('the title and the stamps', () => {
  test('her name once she has given one', () => {
    expect(planCardTitle(HEEL, t)).toBe('v3.card.title');
    expect(planCardTitle({ ...HEEL, name: ' Maria ' }, t)).toBe('v3.card.titleNamed(name=Maria)');
    expect(planCardTitle({ ...HEEL, name: '   ' }, t)).toBe('v3.card.title');
  });

  test('a stamp more at every stage, the header alone between', () => {
    expect(planCardView(HEEL, 'start', ctx).earned).toBe(1);
    const chapters = planCardView(HEEL, 'chapters', ctx);
    expect(chapters.earned).toBe(3);
    expect(chapters.rows).toEqual([]);
    expect(chapters.subtitle).toBe('v3.stamp.count(count=3,total=4)');
    expect(planCardView(HEEL, 'building', ctx).earned).toBe(3);
    expect(planCardView(HEEL, 'reveal', ctx).earned).toBe(4);
    expect(planCardView(HEEL, 'reveal', ctx).subtitle).toBeUndefined();
  });
});
