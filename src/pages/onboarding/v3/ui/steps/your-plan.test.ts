import { describe, expect, test } from 'bun:test';

import { toDateKey } from '@/entities/program';

import type { V3Answers } from '../../model/steps';
import { yourPlan } from './your-plan';

const start = '2026-12-15';
const answers: V3Answers = {
  goals: ['runs', 'mornings'],
  pain: ['heel'],
  side: ['left'],
  duration: ['weeks'],
  morningPain: '5',
  safety: ['none'],
  planDays: ['days5'],
  planMinutes: ['min10'],
  equipment: ['ball'],
  wake: '390',
};

describe('the plan before onboarding writes it', () => {
  test('uses the lead goal, location, wake time and available equipment', () => {
    const plan = yourPlan(answers, start);
    expect(plan.goal?.value).toBe('mornings');
    expect(plan.place).toBe('onboarding.where.heelLeft');
    expect(plan.duration?.value).toBe('weeks');
    expect(plan.rhythm).toBe(true);
    expect(plan.wake).toBe(390);
    expect(plan.today).toBe('yourPlanCare.ball');
    expect(yourPlan({ ...answers, equipment: ['none'] }, start).today).toBe('yourPlanCare.noBall');
    expect(yourPlan({ ...answers, equipment: ['towel'] }, start).today).toBe('yourPlanCare.noBall');
  });

  test('never fills in skipped answers', () => {
    const plan = yourPlan({ pain: ['none'], goals: ['unknown'], wake: '' }, start);
    expect(plan.goal).toBeUndefined();
    expect(plan.place).toBeNull();
    expect(plan.duration).toBeNull();
    expect(plan.rhythm).toBe(false);
    expect(plan.wake).toBeNull();
    expect(plan.check).toBeNull();
    expect(plan.today).toBe('yourPlanCare.seated');
  });

  test('rest replaces the exercise and test date at six, after a stop or for a safety concern', () => {
    expect(yourPlan(answers, start).rest).toBe(false);
    const stops: V3Answers[] = [{ morningPain: '6' }, { morningPain: '10' }, { motionStopped: 'yes' }];
    for (const change of stops) {
      expect(yourPlan({ ...answers, ...change }, start)).toMatchObject({ rest: true, today: 'yourPlanCare.rest', check: null });
    }
    for (const flag of ['calf', 'pop', 'diabetes', 'fall', 'numb']) {
      expect(yourPlan({ ...answers, safety: [flag] }, start)).toMatchObject({ rest: true, today: 'yourPlanCare.doctor', check: null });
    }
  });

  test('three mornings after today and a separate ratings review across New Year', () => {
    const plan = yourPlan(answers, start);
    expect(toDateKey(plan.third)).toBe('2026-12-18');
    expect(toDateKey(plan.review)).toBe('2027-01-02');
  });

  test('the first Foot Check waits until a training day, even across a weekend or clock change', () => {
    const check = (days: number, from: string) => yourPlan({ ...answers, planDays: [`days${days}`] }, from).check;
    expect(check(7, start)).toEqual(new Date(2026, 11, 19));
    expect(check(5, start)).toEqual(new Date(2026, 11, 21));
    expect(check(3, '2026-12-18')).toEqual(new Date(2026, 11, 23));
    expect(check(7, '2026-03-06')).toEqual(new Date(2026, 2, 10));
    expect(check(5, '2026-10-30')).toEqual(new Date(2026, 10, 3));
  });
});
