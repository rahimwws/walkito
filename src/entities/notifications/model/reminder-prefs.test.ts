import { afterEach, expect, test } from 'bun:test';

import { kv } from '@/shared/lib/storage';

import { reminderEnabled, saveReminderPreference } from './reminder-prefs';

afterEach(() => {
  kv.remove('notifications/morning');
  kv.remove('notifications/plan');
});

test('the morning and plan preferences persist independently without changing legacy defaults', () => {
  expect(reminderEnabled('morning')).toBe(true);
  expect(reminderEnabled('plan')).toBe(true);
  saveReminderPreference('morning', false);
  expect(kv.getBoolean('notifications/morning')).toBe(false);
  expect(reminderEnabled('plan')).toBe(true);
  saveReminderPreference('plan', false);
  saveReminderPreference('morning', true);
  expect(reminderEnabled('morning')).toBe(true);
  expect(reminderEnabled('plan')).toBe(false);
});
