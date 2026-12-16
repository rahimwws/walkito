import { describe, expect, test } from 'bun:test';

import { formatDateKey } from './format';
import { intakeScore, morningProgress, painAxis, shiftKey } from './progress-data';

const start = '2026-12-15';
const intake = { completedAt: new Date(2026, 11, 15, 18).getTime(), pain: ['heel'], morningPain: 3 };

describe('an explicit starting score, even when onboarding ended after noon', () => {
  test('timeline, chart, counts and average use the same Tuesday once', () => {
    const history = [...Array(11).fill(null), 2, 3, 1];
    const score = intakeScore(intake, start, 3);
    const result = morningProgress(history, '2026-12-18', 'week', 4, score);
    expect(result.start).toEqual({ date: start, value: 3 });
    expect(result.readings[0]).toEqual(result.start);
    expect(result.bars.map((bar) => bar.value)).toEqual([null, null, null, 3, 2, 3, 1]);
    expect(result.summary.average).toBe(2.3);
    expect(result.counts).toEqual({ none: 0, pain: 4, unlogged: 0 });
    expect(history[10]).toBeNull();
  });

  test('zero is real, and a correction wins without adding a second reading', () => {
    expect(intakeScore({ ...intake, morningPain: 0 }, start, null)).toBe(0);
    const score = intakeScore(intake, start, 0);
    const result = morningProgress([...Array(12).fill(null), 0, 2], '2026-12-16', 'week', 2, score);
    expect(result.start).toEqual({ date: start, value: 0 });
    expect(result.readings).toHaveLength(2);
    expect(result.summary.average).toBe(1);
    expect(result.counts.none).toBe(1);
  });

  test('no invented reading for a skipped question, an old plan or a missing morning', () => {
    expect(intakeScore({ ...intake, morningPain: null }, start, 6)).toBeNull();
    expect(intakeScore({ ...intake, pain: ['none'] }, start, null)).toBeNull();
    expect(intakeScore(intake, '2026-12-16', 4)).toBeNull();
    expect(intakeScore({ ...intake, morningPain: 11 }, start, null)).toBeNull();
    const result = morningProgress([...Array(13).fill(null), 2], '2026-12-17', 'week', 3, null);
    expect(result.readings).toEqual([{ date: '2026-12-17', value: 2 }]);
    expect(result.counts.unlogged).toBe(2);
  });

  test('the first morning stays on its own date as the window moves', () => {
    const result = morningProgress([...Array(13).fill(null), 1], '2026-12-22', 'week', 8, 3);
    expect(result.start?.date).toBe(start);
    expect(result.summary).toEqual({ average: 1, previous: 3, delta: -2 });
    expect(result.counts).toEqual({ none: 0, pain: 1, unlogged: 6 });
    const quarter = morningProgress([...Array(181).fill(null), 1], '2026-12-18', 'quarter', 4, 3);
    expect(quarter.bars.at(-1)?.value).toBe(2);
  });
});

test('the axis fits the readings and baseline without exaggerating small changes', () => {
  const points = [1, 2, 3].map((value) => ({ from: start, to: start, value, latest: false }));
  expect(painAxis(points, 3)).toEqual([4, 2, 0]);
  expect(painAxis(points, 10)).toEqual([10, 5, 0]);
  expect(painAxis([{ ...points[0], value: 10 }], 10)).toEqual([10, 8, 6]);
  expect(painAxis([], null)).toEqual([10, 5, 0]);
});

test('seven distinguishable Russian chart ticks', () => {
  expect(Array.from({ length: 7 }, (_, i) => formatDateKey(shiftKey(start, i), 'ru', 'weekday')))
    .toEqual(['Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс', 'Пн']);
});
