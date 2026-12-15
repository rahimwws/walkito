import { expect, test } from 'bun:test';

import { scoreDate, todayHeading } from './dates';
import { weekMark } from './week-mark';

test('only unfinished past sessions count as skipped, not rest or upcoming days', () => {
  expect(weekMark('rest', true, false)).toBeNull();
  expect(weekMark('strength', false, false)).toBe('planned');
  expect(weekMark('test', false, false)).toBe('test');
  expect(weekMark('strength', true, false)).toBe('skipped');
  expect(weekMark('strength', true, true)).toBe('planned');
  expect(weekMark('test', true, true)).toBe('test');
});

test('Russian dates start the heading with a capital and keep day and month together', () => {
  expect(todayHeading(new Date(2026, 11, 18, 12), 'ru')).toBe('Пятница, 18 декабря');
  expect(scoreDate(new Date(2026, 11, 15, 12), 'ru')).toBe('15\u00a0декабря');
});
