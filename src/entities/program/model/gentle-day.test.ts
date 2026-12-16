import { afterEach, describe, expect, test } from 'bun:test';

import { kv } from '@/shared/lib/storage';

import { gentleDayToday } from './gentle-day';
import { allLogs, dateKeyForDay, fromDateKey, logFlare, logFor, logPain, writeLog } from './state';
import { attendanceLevel } from './streak';

const day = 9731;
const at = (hour: number) => fromDateKey(dateKeyForDay(day)).setHours(hour);
const saved = kv.getString('program/logs');

afterEach(() => {
  delete (allLogs() as Record<number, unknown>)[day];
  if (saved == null) kv.remove('program/logs');
  else kv.set('program/logs', saved);
});

describe('a gentle day follows the first-steps check-in', () => {
  test('six is enough, without a workout or a second check-in', () => {
    const log = logPain(day, 6, [], at(7));
    expect(gentleDayToday(at(7))).toBe(true);
    expect(gentleDayToday(at(23))).toBe(true);
    expect(gentleDayToday(at(24))).toBe(false);
    expect(attendanceLevel({ log, rest: false, beforeCutover: false })).toBe('checkin');
    expect(logFor(day)).toBe(log);
    expect(log.sessionCompleted).toBe(false);
    expect(log.exercisesDone).toEqual([]);
  });

  test('an afternoon correction replaces the morning score, not the morning time', () => {
    logPain(day, 5, [], at(8));
    expect(gentleDayToday(at(8))).toBe(false);
    logPain(day, 10, [], at(15));
    expect(gentleDayToday(at(15))).toBe(true);
    logPain(day, 0, [], at(16));
    expect(gentleDayToday(at(16))).toBe(false);
  });

  test('a flare can neither start nor cancel the gentle day', () => {
    logFlare(day, 9, [], at(7));
    expect(gentleDayToday(at(7))).toBe(false);
    logPain(day, 7, [], at(8));
    logFlare(day, 1, [], at(18));
    expect(gentleDayToday(at(18))).toBe(true);
  });

  test('an unmarked evening check-in is not a first-steps answer', () => {
    logPain(day, 8, [], at(19));
    expect(gentleDayToday(at(20))).toBe(false);
  });

  test('a log from a different calendar date cannot suspend today', () => {
    logPain(day, 8, [], at(-15));
    expect(gentleDayToday(at(7))).toBe(false);
  });

  test('missing and malformed readings do not turn into a high rating', () => {
    expect(gentleDayToday(at(7))).toBe(false);
    for (const score of [11, 6.2, NaN, Infinity]) {
      writeLog(day, { painMorning: score, painEntries: [{ score, at: at(7) }] }, at(7));
      expect(gentleDayToday(at(7))).toBe(false);
    }
  });
});
