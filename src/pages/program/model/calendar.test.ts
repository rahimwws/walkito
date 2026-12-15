import { describe, expect, test } from 'bun:test';

import { daysBetween, firstStepsStatus, nextTestDate, toDateKey } from '@/entities/program';
import { translatorFor } from '@/shared/lib/i18n';
import { comparisonDate } from '@/shared/lib/plan-checks';

import { calendarMark } from './calendar';
import { testLine } from './plan-view';

const start = '2026-12-15';
const today = '2026-12-16';
const saturday = '2026-12-19';
const monday = '2026-12-21';

describe('the first check and the comparison', () => {
  test('the training day in next week’s preview beats a due date on a rest day', () => {
    const days = [{ date: saturday, type: 'rest' }, { date: monday, type: 'test' }] as const;
    expect(nextTestDate(days, today, saturday)).toBe(monday);
    expect(daysBetween(today, monday)).toBe(5);
    const first = { kind: 'test', state: 'next', date: monday, first: true } as const;
    expect(testLine(translatorFor('en'), first, today, () => 'Dec 21')).toBe('First Foot Check · Dec 21');
    expect(toDateKey(comparisonDate(start))).toBe('2027-01-02');
  });

  test('a postponed test does not move the comparison or create a check on a finished day', () => {
    const days = [{ date: today, type: 'test' }, { date: monday, type: 'mobility' }] as const;
    expect(nextTestDate(days, today, start)).toBe(today);
    expect(nextTestDate(days, saturday, start)).toBeNull();
    expect(nextTestDate(days, saturday, '2027-01-04')).toBe('2027-01-04');
    expect(toDateKey(comparisonDate(monday, 7))).toBe('2027-01-02');
  });
});

test('the calendar only calls a past planned training day missed, never a rest day or an unknown day', () => {
  expect(calendarMark('2026-12-14', 'strength', start, today, false)).toBeNull();
  expect(calendarMark(start, 'strength', start, today, true)).toBe('done');
  expect(calendarMark(start, 'test', start, today, false)).toBe('missed');
  expect(calendarMark(start, 'rest', start, today, false)).toBeNull();
  expect(calendarMark(start, undefined, start, today, false)).toBeNull();
  expect(calendarMark(today, 'strength', start, today, false)).toBe('session');
  expect(calendarMark(monday, 'test', start, today, false)).toBe('test');
});

test('the free routine has its own completion, independent of the locked session', () => {
  const record = { date: today, routineId: 'first_steps', exercises: [{ id: 'foot_roll', status: 'done' as const }] };
  expect(firstStepsStatus([], today, false)).toBeNull();
  expect(firstStepsStatus([{ ...record, date: start }, { ...record, routineId: 'morning' }], today, true)).toBe('ready');
  expect(firstStepsStatus([record], today, false)).toBe('done');
  const partial = { ...record, exercises: [...record.exercises, { id: 'big_toe_lift', status: 'skipped' as const }] };
  expect(firstStepsStatus([partial], today, true)).toBe('partial');
  expect(firstStepsStatus([partial, record], today, true)).toBe('done');
});
