import { describe, expect, test } from 'bun:test';

import { addDays, daysBetween, streakThrough, type LevelInput } from '@/entities/program';

import { CARE_GOAL, careLevel, careWeekFor } from './week';

const monday = '2026-12-07';
const rating = { painMorning: 0, sessionCompleted: false };
const session = { painMorning: null, sessionCompleted: true };
const library = { painMorning: null, sessionCompleted: false, libraryDone: true };

function summary(logs: Record<number, LevelInput['log']>, day: number, pending = false, start = monday) {
  const streak = streakThrough(day, (n) => careLevel(logs[n]) !== 'none', true);
  return careWeekFor(addDays(start, day - 1), start, (n) => logs[n], streak, pending);
}

describe('days of care', () => {
  test('a zero or a difficult morning counts without training, and actual sessions override the rating mark', () => {
    expect(careLevel(rating)).toBe('checkin');
    expect(careLevel({ ...rating, painMorning: 8 })).toBe('checkin');
    expect(careLevel({ ...rating, sessionCompleted: true, libraryDone: true })).toBe('full');
    expect(careLevel({ ...rating, libraryDone: true })).toBe('full');
    expect(careLevel({ ...rating, painMorning: null })).toBe('none');
    expect(summary({ 1: rating, 2: session, 3: library, 4: { ...rating, sessionCompleted: true } }, 4).done).toBe(CARE_GOAL);
  });

  test('the weekly goal stays at four; actual attendance can be zero through seven and resets on Monday', () => {
    const logs = Object.fromEntries(Array.from({ length: 7 }, (_, i) => [i + 1, rating]));
    expect(CARE_GOAL).toBe(4);
    expect(summary({}, 1).done).toBe(0);
    for (let day = 1; day <= 7; day++) expect(summary(logs, day).done).toBe(day);
    expect(summary(logs, 8)).toMatchObject({ done: 0, current: 7 });
  });

  test('a finished but unfiled session upgrades the mark, never double counts today or writes history', () => {
    const logs = { 1: session };
    expect(summary(logs, 2)).toMatchObject({ done: 1, current: 1, total: 1 });
    const pending = summary(logs, 2, true);
    expect(pending).toMatchObject({ done: 2, current: 2, longest: 2, total: 2 });
    expect(pending.mark(pending.today)).toBe('full');
    expect(summary(logs, 2).mark(pending.today)).toBe('none');
    for (const logged of [rating, session, library]) {
      const alreadyCounted = summary({ ...logs, 2: logged }, 2, true);
      expect(alreadyCounted).toMatchObject({ done: 2, current: 2, total: 2 });
      expect(alreadyCounted.mark(pending.today)).toBe('full');
    }
  });

  test('automatic spare days protect the original run without filling a goal segment', () => {
    const firstWeek = Object.fromEntries(Array.from({ length: 8 }, (_, i) => [i + 1, session]));
    expect(summary(firstWeek, 8).spares).toBe(1);
    const after = summary({ ...firstWeek, 10: rating }, 10);
    expect(after).toMatchObject({ done: 2, current: 9, total: 9, spares: 0 });
    expect(after.mark('2026-12-15')).toBe('spare');
    expect(after.mark('2026-12-16')).toBe('checkin');
    expect(summary({}, 22).spares).toBe(2);
  });

  test('pre-cutover credits stay in the lifetime streak but a silent rest day is not a new care action', () => {
    const streak = streakThrough(3, () => true, true);
    const week = careWeekFor('2026-12-09', monday, (n) => n === 2 ? undefined : rating, streak);
    expect(week).toMatchObject({ total: 3, longest: 3, current: 3, done: 2 });
    expect(week.mark('2026-12-08')).toBe('none');
  });

  test('partial first weeks, calendar boundaries, and dates beyond the initial program use local dates', () => {
    const start = '2026-12-31';
    const first = summary({ 1: rating, 2: library, 3: session }, 2, false, start);
    expect(first.done).toBe(2);
    expect(first.mark('2026-12-30')).toBe('none');
    expect(first.mark('2027-01-02')).toBe('none');
    const winter = '2027-11-07';
    const day = daysBetween(start, winter) + 1;
    expect(summary({ [day]: rating, [day - 1]: session }, day, false, start).done).toBe(2);
  });
});
