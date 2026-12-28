import { mock, setSystemTime } from 'bun:test';
import assert from 'node:assert/strict';
import { NO_SIGNALS, todayHealthInputs } from '@/entities/health/model/metrics';
import { kv } from '@/shared/lib/storage';

const scenario = process.argv[2];
const now = new Date(2026, 11, 28, 15, 30).getTime();
setSystemTime(now);
let allowed = scenario !== 'permission before completion';
const scheduled: string[] = [];
const pending = new Set<string>();
mock.module('react-native', () => ({ Platform: { OS: 'ios' } }));
mock.module('expo-constants', () => ({ default: {} }));
mock.module('@/shared/lib/analytics', () => ({ track() {}, setPerson() {} }));
mock.module('@/shared/lib/supabase', () => ({ supabase: null, currentUserId: async () => null }));
mock.module('@/shared/config', () => ({ SUPPORT_EMAIL: '' }));
mock.module('@/entities/health', () => ({ healthSignals: () => NO_SIGNALS, todayHealthInputs, STEP_CHECK_MARK: 10_000 }));
mock.module('expo-notifications', () => ({
  SchedulableTriggerInputTypes: { DATE: 'date' },
  setNotificationHandler() {},
  getPermissionsAsync: async () => ({ granted: allowed, canAskAgain: true }),
  requestPermissionsAsync: async () => { allowed = true; return { granted: true }; },
  getAllScheduledNotificationsAsync: async () => [...pending].map(identifier => ({ identifier, content: {} })),
  cancelScheduledNotificationAsync: async (id: string) => pending.delete(id),
  dismissNotificationAsync: async () => {},
  scheduleNotificationAsync: async ({ identifier }: { identifier: string }) => {
    scheduled.push(identifier);
    pending.add(identifier);
    return identifier;
  },
}));

if (scenario === 'build 96') kv.set('session/onboarded', true);
const { completeOnboarding } = await import('@/entities/session/model/onboarding');
const { onAppOpen, refresh, planWindow } = await import('@/entities/notifications/model/scheduler');
const { requestNotificationAccess } = await import('@/entities/notifications/model/notifications');
if (scenario === 'after deletion') {
  await onAppOpen(now);
  await refresh(now + 10000);
  assert.deepEqual(scheduled, []);
  assert.equal(kv.contains('notify/laid'), false);
} else if (scenario === 'permission before completion') {
  pending.add('plan-2027-01-02');
  assert.equal(await requestNotificationAccess('onboarding'), true);
  await refresh(now);
  assert.deepEqual(scheduled, []);
  assert.equal(pending.size, 0);
  completeOnboarding();
  await refresh(now);
  assert.ok(pending.size > 0);
} else {
  assert.equal(kv.contains('programme/person'), false);
  await onAppOpen(now);
  const expected = planWindow(now).map(item => `plan-${item.dateKey}`);
  assert.ok(expected.length > 0);
  assert.deepEqual(scheduled, expected);
}
