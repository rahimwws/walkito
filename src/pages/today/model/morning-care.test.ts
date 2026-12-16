import { afterAll, beforeEach, describe, expect, test } from 'bun:test';

import {
  allLogs,
  checkInOn,
  firstStepOn,
  lastFlareOn,
  logFlare,
  logPain,
  morningCopy,
  morningHistory,
  painEntriesOn,
  painSeries,
  programState,
  setProgramState,
  startProgram,
  todayKey,
  writeLog,
} from '@/entities/program';
import { translatorFor } from '@/shared/lib/i18n';
import { kv } from '@/shared/lib/storage';

import { heroOf, type HeroFacts } from './hero';
import { morningScoreDue, saveMorningScore } from './morning-score';

const at = (day: number, hour = 8) => new Date(2026, 11, 14 + day, hour).getTime();
const intake = { completedAt: at(1, 16), pain: ['heel'], morningPain: 3 };
const keys = ['program/logs', 'plan/step-down'];
const saved = { state: programState(), logs: { ...allLogs() }, storage: new Map(keys.map((key) => [key, kv.getString(key)])) };
const logs = allLogs() as Record<number, unknown>;

beforeEach(() => {
  for (const day of Object.keys(logs)) delete logs[Number(day)];
  startProgram({ planLength: 84, focus: 'foot', progressionOffset: 0 }, at(1, 16));
});

afterAll(() => {
  for (const day of Object.keys(logs)) delete logs[Number(day)];
  Object.assign(logs, saved.logs);
  setProgramState(saved.state);
  for (const [key, value] of saved.storage) {
    if (value == null) kv.remove(key);
    else kv.set(key, value);
  }
});

describe('one deliberate first-step rating per local day', () => {
  test('works without a session on day one and beyond week one, not by default in the evening', () => {
    expect(morningScoreDue(at(1))).toBe(true);
    expect(morningScoreDue(at(14, 17))).toBe(true);
    expect(morningScoreDue(at(14, 18))).toBe(false);
    expect(saveMorningScore(14, 3, false, at(14, 16))).toBe(true);
    expect(morningScoreDue(at(14, 17))).toBe(false);
    expect(checkInOn(14)).toMatchObject({ score: 3, at: at(14, 16), question: 'firstSteps' });
    expect(firstStepOn(14)).toBe(3);
    expect(painSeries(todayKey(at(14)), 7)).toEqual(morningHistory(null, at(14, 17)).week);
  });

  test('a correction keeps the original clock time, zero, and any later flare', () => {
    saveMorningScore(9, 4, false, at(9, 15));
    logFlare(9, 6, ['heel'], at(9, 16));
    expect(saveMorningScore(9, 9, false, at(9, 17))).toBe(false);
    expect(saveMorningScore(9, 0, true, at(9, 20))).toBe(true);
    expect(painEntriesOn(9)).toHaveLength(2);
    expect(lastFlareOn(9)?.score).toBe(6);
    expect(checkInOn(9)).toMatchObject({ score: 0, at: at(9, 15) });
    expect(morningHistory(null, at(9, 21))).toMatchObject({ total: 1, today: 0 });
    expect(allLogs()[9].painMorning).toBe(0);
  });

  test('evening words, older afternoon logs and flare-only days never become morning ratings', () => {
    logPain(1, 2, [], at(1, 20), 'day');
    logPain(2, 5, [], at(2, 14));
    logFlare(3, 7, [], at(3));
    expect(morningHistory(null, at(3)).total).toBe(0);
    expect(checkInOn(1)?.score).toBe(2);
    expect(checkInOn(3)).toBeNull();
    expect(saveMorningScore(2, 8, false, at(2, 17))).toBe(false);
    expect(saveMorningScore(3, 1, false, at(3, 15))).toBe(true);
    expect(morningHistory(null, at(3, 16)).yesterday).toBeNull();
  });

  test('a late or repeated tap cannot file under yesterday or an invalid score', () => {
    expect(saveMorningScore(3, 2, false, at(4))).toBe(false);
    expect(saveMorningScore(4, 11, false, at(4))).toBe(false);
    expect(saveMorningScore(4, 0.5, false, at(4))).toBe(false);
    expect(morningHistory(null, at(4)).total).toBe(0);
  });

  test('legacy single readings still count when sync restores an empty entries array', () => {
    writeLog(1, { painMorning: 0, painEntries: [] }, at(1));
    expect(firstStepOn(1)).toBe(0);
    expect(checkInOn(1)?.score).toBe(0);
    expect(morningScoreDue(at(1))).toBe(false);
  });
});

describe('personal comparisons', () => {
  test('onboarding is a separate baseline, not another required answer or one of the three mornings', () => {
    logPain(1, 3, ['heel'], at(1, 16));
    expect(morningHistory(intake, at(1, 17))).toMatchObject({ today: 3, total: 0, baseline: 3 });
    saveMorningScore(2, 5, false, at(2));
    expect(morningHistory(intake, at(2)).yesterday).toBe(3);
    saveMorningScore(4, 4, false, at(4));
    expect(morningHistory(intake, at(4)).threeMean).toBeNull();
    saveMorningScore(6, 3, false, at(6));
    const actual = morningHistory(intake, at(6));
    expect(actual.threeMean).toBe(4);
    expect(actual.total).toBe(3);
    expect(actual.week).toEqual([null, 3, 5, null, 4, null, 3]);
    expect(actual.yesterday).toBeNull();
    const copy = morningCopy(actual, 'en', translatorFor('en'));
    expect(copy.result).not.toContain('yesterday');
    expect(copy.comparison).toContain('4/10');
  });

  test('first zero and lowest morning are strict, never repeated for ties', () => {
    for (const [day, value] of [[1, 5], [2, 3], [3, 0], [4, 0]]) logPain(day, value, [], at(day));
    expect(morningHistory(null, at(2)).milestone).toBe('lowest');
    expect(morningHistory(null, at(3)).milestone).toBe('firstZero');
    expect(morningHistory(null, at(4)).milestone).toBeNull();
    expect(morningHistory(null, at(4)).yesterday).toBe(0);
    expect(morningCopy(morningHistory(null, at(4)), 'en', translatorFor('en')).result).toContain('0 out of 10 yesterday');
  });

  test('an unchanged or rising score still gives the dated comparison across long gaps', () => {
    for (const [day, value] of [[2, 5], [18, 6], [31, 7]]) logPain(day, value, [], at(day));
    const result = morningHistory(null, at(31));
    expect(result.threeMean).toBe(6);
    expect(result.milestone).toBeNull();
    expect(morningCopy(result, 'ru', translatorFor('ru')).comparison).toContain('2026');
    logPain(18, 5, [], at(18));
    logPain(31, 5, [], at(31));
    expect(morningHistory(null, at(31)).threeMean).toBe(5);
  });

  test('a weekly milestone requires three real mornings on each side and a full point', () => {
    for (const day of [1, 4, 7]) logPain(day, 5, [], at(day));
    for (const day of [8, 11]) logPain(day, 4, [], at(day));
    expect(morningHistory(null, at(14)).milestone).toBeNull();
    logPain(14, 4, [], at(14));
    expect(morningHistory(null, at(14)).milestone).toBe('weekLower');
    logPain(14, 5, [], at(14));
    expect(morningHistory(null, at(14)).milestone).toBeNull();
  });
});

test('the one post-rating action respects Day 1, saved work, tests and completion', () => {
  const facts: HeroFacts = { afterRating: true, entitled: false, sessionCount: 0, resumable: false, planOff: false, firstStepsToday: false, sessionToday: false };
  expect(heroOf(facts)).toBe('day1');
  expect(heroOf({ ...facts, resumable: true })).toBe('resume');
  expect(heroOf({ ...facts, afterFirstDay: true })).toBe('firstSteps');
  const subscriber = { ...facts, entitled: true, sessionCount: 1 };
  expect(heroOf(subscriber)).toBe('firstSteps');
  expect(heroOf({ ...subscriber, testToday: true })).toBe('plan');
  expect(heroOf({ ...subscriber, planInProgress: true })).toBe('plan');
  expect(heroOf({ ...subscriber, sessionToday: true, planOff: true })).toBe('done');
});
