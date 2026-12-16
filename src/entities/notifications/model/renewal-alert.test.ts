import { afterEach, describe, expect, test } from 'bun:test';

import { kv } from '@/shared/lib/storage';

import { reminderEnabled, saveReminderPreference } from './reminder-prefs';
import { renewalPlan, trialReminderAt } from './renewal-alert';

const at = (day: number, hour = 12, minute = 0) => new Date(2026, 11, day, hour, minute).getTime();
const trial = { startedAt: at(15), expiresAt: at(22), willRenew: true };

describe('billing reminders', () => {
  afterEach(() => kv.remove('notifications/renewal'));

  test('on by default; opting out is independent of the morning and plan switches', () => {
    const morning = reminderEnabled('morning');
    const plan = reminderEnabled('plan');
    expect(reminderEnabled('renewal')).toBe(true);
    saveReminderPreference('renewal', false);
    expect(kv.getBoolean('notifications/renewal')).toBe(false);
    expect(reminderEnabled('renewal')).toBe(false);
    expect(reminderEnabled('morning')).toBe(morning);
    expect(reminderEnabled('plan')).toBe(plan);
    saveReminderPreference('renewal', true);
    expect(reminderEnabled('renewal')).toBe(true);
  });

  test('day 6 follows the actual expiry, even after restoring or moving the end', () => {
    expect(renewalPlan(trial, true, null, at(15))).toEqual({ trial, at: at(20) });
    expect(renewalPlan(trial, true, null, at(19))).toEqual({ trial, at: at(20) });
    const moved = { ...trial, expiresAt: at(23, 14, 30) };
    const previous = { startedAt: trial.startedAt, at: at(20) };
    expect(renewalPlan(moved, true, previous, at(19))).toEqual({ trial: moved, at: at(21, 14, 30) });
    expect(renewalPlan(moved, true, previous, at(20, 13))).toBe('hold');
  });

  test('a cold launch waits for the store, while an explicit opt-out always cancels', () => {
    const previous = { startedAt: trial.startedAt, at: at(20) };
    expect(renewalPlan(undefined, true, previous, at(17))).toBe('hold');
    expect(renewalPlan(undefined, false, previous, at(17))).toBe('cancel');
    expect(renewalPlan(trial, false, previous, at(17))).toBe('cancel');
    expect(renewalPlan(null, true, previous, at(17))).toBe('cancel');
  });

  test('no purchase, a cancellation, a lapse or a trigger already due cannot create an alert', () => {
    expect(renewalPlan(null, true, null, at(15))).toBe('cancel');
    expect(renewalPlan({ ...trial, willRenew: false }, true, null, at(15))).toBe('cancel');
    expect(renewalPlan(trial, true, null, at(22))).toBe('cancel');
    expect(renewalPlan(trial, true, null, at(20))).toBe('cancel');
    expect(renewalPlan(trial, true, null, at(14))).toBe('cancel');
    expect(renewalPlan({ ...trial, expiresAt: at(15, 12, 5) }, true, null, at(15))).toBe('cancel');
    expect(renewalPlan({ ...trial, expiresAt: Number.NaN }, true, null, at(15))).toBe('cancel');
  });

  test('the projected date and actual reminder both respect the local trial delivery hours', () => {
    for (const [expiresAt, expected] of [
      [at(22, 0, 1), at(20, 7)],
      [at(22, 7), at(20, 7)],
      [at(22, 21, 29), at(20, 21, 29)],
      [at(22, 21, 30), at(20, 21, 29)],
      [at(22, 23, 59), at(20, 21, 29)],
    ]) {
      expect(trialReminderAt(expiresAt)).toBe(expected);
      const window = { ...trial, expiresAt };
      expect(renewalPlan(window, true, null, at(15))).toEqual({ trial: window, at: expected });
    }
  });
});
