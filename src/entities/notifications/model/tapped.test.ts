import { describe, expect, test } from 'bun:test';

import { notificationOpenOf, notificationTimeMs } from './tapped';

describe('notificationOpenOf', () => {
  test('names the first-week reminders by their kind', () => {
    expect(notificationOpenOf({ kind: 'trial-ending' })).toEqual({ type: 'trial-ending' });
    expect(notificationOpenOf({ kind: 'next-day' })).toEqual({ type: 'next-day' });
    expect(notificationOpenOf({ kind: 'first-step' })).toEqual({ type: 'first-step' });
  });

  test('says which Day 1 reminder and which plan nudge', () => {
    expect(notificationOpenOf({ kind: 'day-one', reminder: 2 })).toEqual({ type: 'day-one', reminder: 2 });
    expect(notificationOpenOf({ kind: 'day-one' })).toEqual({ type: 'day-one', reminder: 1 });
    expect(notificationOpenOf({ kind: 'plan-notification', notification: 'session', date: '2026-11-20' })).toEqual({
      type: 'plan-notification',
      plan: 'session',
    });
  });

  test('an unknown kind is other, a dev preview is nothing', () => {
    expect(notificationOpenOf({ kind: 'something-new' })).toEqual({ type: 'other' });
    expect(notificationOpenOf({})).toEqual({ type: 'other' });
    expect(notificationOpenOf({ kind: 'dev-preview', notification: 'session' })).toBeNull();
  });
});

describe('the first week\'s push', () => {
  test('says which reason it was', () => {
    expect(
      notificationOpenOf({ kind: 'plan-notification', notification: 'trial', date: '2026-12-07', reason: 'score' }),
    ).toEqual({ type: 'plan-notification', plan: 'trial', reason: 'score' });
  });
});

describe('notificationTimeMs', () => {
  test('iOS gives seconds and Android milliseconds; both read as ms', () => {
    const now = Date.UTC(2026, 11, 6, 8, 0, 0);
    expect(notificationTimeMs(now / 1000)).toBeCloseTo(now, -1);
    expect(notificationTimeMs(now)).toBe(now);
  });

  test('a tap a few seconds old is fresh on either platform', () => {
    const now = Date.now();
    for (const date of [now / 1000 - 5, now - 5000]) {
      expect(Math.abs(now - notificationTimeMs(date))).toBeLessThan(60_000);
    }
  });
});
