import { mock, setSystemTime } from 'bun:test';
import assert from 'node:assert/strict';
import { profiles } from './programme-people';

const localOnly = process.argv[2] === 'local-only';
const refused = process.argv[2] === 'reload-refused';
const events: string[] = [];
const { kv } = await import('@/shared/lib/storage');
const clear = kv.clearAll;
kv.clearAll = () => { events.push('clear'); clear(); };

process.env.EXPO_PUBLIC_SUPABASE_URL = 'https://example.invalid';
process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = 'test';
let spare: string | null = 'runner';
const lookup = Promise.withResolvers<void>();
mock.module('react-native-url-polyfill/auto', () => ({}));
mock.module('react-native', () => ({
  AppState: { addEventListener() {} }, Linking: {}, Platform: { select: () => '' }, StyleSheet: { create: Object }, Text: 'span',
}));
mock.module('expo-constants', () => ({ default: {} }));
mock.module('expo-secure-store', () => ({
  getItemAsync: async () => spare,
  deleteItemAsync: async () => { spare = null; },
}));
mock.module('@supabase/supabase-js', () => ({
  createClient: () => ({
    rpc: async (name: string) => {
      events.push(name);
      if (localOnly) throw new Error('offline');
      return { error: null };
    },
    from() { events.push('unexpected push'); },
    auth: {
      stopAutoRefresh() {}, onAuthStateChange() {},
      async getSession() { await lookup.promise; return { data: { session: null } }; },
      async signOut() { events.push('sign out'); if (localOnly) throw new Error('offline'); },
      async signInAnonymously() { events.push('unexpected sign in'); return { data: {} }; },
    },
  }),
}));
mock.module('expo', () => ({
  requireOptionalNativeModule: () => ({}),
  reloadAppAsync: async () => {
    events.push('reload');
    if (refused) throw new Error('refused');
  },
}));
const scheduling = Promise.withResolvers<string>();
mock.module('expo-notifications', () => ({
  setNotificationHandler() {},
  async scheduleNotificationAsync() { await scheduling.promise; events.push('scheduled'); return 'runner'; },
  async cancelAllScheduledNotificationsAsync() { events.push('cancel'); if (refused) throw new Error('unavailable'); },
  async dismissAllNotificationsAsync() { events.push('dismiss'); },
  clearLastNotificationResponse() { events.push('forget tap'); },
}));
mock.module('@/shared/lib/analytics', () => ({ track() {}, setPerson() {} }));
mock.module('@/entities/profile', () => ({ getIntake: () => null, resetProfile() {}, resetIntake() {}, clearStory() {} }));
const program = await import('@/entities/program');
const { savePerson, programmeFor, getProgramme, recordRecount, recounts, saveDailyZones, markedDays, atDay } = await import('@/entities/programme');
const { programmeSession } = await import('@/features/next-session/model/programme-session');
const { pushPlan } = await import('@/entities/program/sync');
const { scheduleNotification, clearAccountNotifications } = await import('@/entities/notifications/model/notifications');
const onboarding = await import('@/entities/session/model/onboarding');
const deletion = await import('@/entities/session/model/delete-account');
const now = Date.now();
setSystemTime(now);
const runner = { ...profiles[1].person, firstPain: 8 };
const footballer = profiles[2].person;
savePerson(runner);
saveDailyZones(['heel'], atDay(now, -11));
saveDailyZones(['calf'], now);
assert.equal(markedDays(now).length, 2);
recordRecount(19, now);
recordRecount('later', now);
assert.equal(recounts().counts[0].value, 19);
onboarding.completeOnboarding();
program.startProgram({ planLength: 84, progressionOffset: 0, focus: 'foot' });
program.logPain(1, 8, ['heel'], now, 'firstSteps');
assert.equal(programmeSession(getProgramme()!, 'first_steps', now).position, 'seated');
assert.equal(programmeSession(programmeFor(footballer), 'pre_football', now).position, 'seated');

let unmount!: () => void;
const react = await import('react');
mock.module('react', () => ({
  ...react,
  useRef: (current: unknown) => ({ current }),
  useState: (initial: unknown) => [initial, (value: unknown) => { if (value === 'profile.deleteLocalOnly') events.push('message'); }],
  useEffect: (run: () => void | (() => void)) => { const cleanup = run(); if (cleanup) unmount = cleanup; },
}));
mock.module('expo-router', () => ({ useNavigation: () => ({ setOptions() {}, goBack() { events.push('close'); } }) }));
mock.module('expo-haptics', () => ({ NotificationFeedbackType: {}, notificationAsync() {} }));
mock.module('@/shared/lib/i18n', () => ({ useT: () => (key: string) => key }));
mock.module('@/shared/lib/sheet-route', () => ({ useSheetHandlers() {}, useSheetRoute() {} }));
mock.module('@/shared/config', () => ({
  accents: { light: { red: {} } }, colors: {}, target: {}, themes: { light: { colors: {} } },
  fonts: { regular() {}, semibold() {}, medium() {} },
}));
mock.module('@/shared/ui/button', () => ({ Button: 'button' }));
mock.module('@/shared/ui/primary-button', () => ({ PrimaryButton: 'button' }));
mock.module('@/shared/ui/sheet', () => ({ SheetScreen: 'section' }));
mock.module('@/entities/purchase', () => ({ useSubscription: () => null, usePassWindow: () => ({}) }));
mock.module('@/entities/session', () => ({ ...deletion, ...onboarding }));
mock.module('@/entities/notifications', () => ({ clearAccountNotifications }));
mock.module('@/features/home-widget', () => ({ async resetWidget() { events.push('widget'); } }));
mock.module('@/widgets/session-player', () => ({ clearVoice() { events.push('voice'); } }));
const { DeleteAccountSheetScreen } = await import('@/pages/profile/ui/delete-account-sheet');
const sheet = DeleteAccountSheetScreen();
const facts = { painSide: null, painZones: [], goalAnswer: null, sport: 'run' };
const running = pushPlan(facts);
const queued = pushPlan(facts);
const reminder = { content: { title: 'runner' }, trigger: null };
const pending = scheduleNotification(reminder);
sheet.props.footer.props.children[0].props.onPress();
await Bun.sleep(0);
assert.deepEqual(events, ['delete_account', 'sign out']);
scheduling.resolve('runner');
await pending;
await Bun.sleep(0);
assert.deepEqual(events, ['delete_account', 'sign out', 'scheduled', 'cancel', 'dismiss', 'forget tap', 'clear', 'voice', localOnly ? 'message' : 'close']);
assert.equal(spare, null);
assert.deepEqual(kv.getAllKeys(), []);
assert.deepEqual(recounts(), { counts: [] });
assert.deepEqual(markedDays(now), []);
lookup.resolve();
assert.deepEqual(await Promise.all([running, queued]), ['skipped', 'skipped']);
assert.equal(await pushPlan(facts, { urgent: true }), 'skipped');
await scheduleNotification(reminder);
assert.equal(events.filter(e => e === 'scheduled').length, 1);
assert.ok(!events.some(e => e.startsWith('unexpected')));
kv.set('usage/late', true);
events.push('gone');
unmount();
await Bun.sleep(0);
assert.deepEqual(events.slice(-4), ['gone', 'widget', 'clear', 'reload']);
assert.equal(kv.contains('usage/late'), false);
if (refused) {
  assert.equal(onboarding.onboardingDone(), false);
  assert.equal(programmeSession(programmeFor(footballer), 'pre_football', now).position, 'standing');
} else {
  assert.deepEqual(kv.getAllKeys(), []);
  for (const key of Object.keys(require.cache)) {
    if (key.includes('/src/entities/program') || key.includes('/src/features/next-session')) delete require.cache[key];
  }
  const fresh = await import('@/entities/programme');
  const { programmeSession: session } = await import('@/features/next-session/model/programme-session');
  assert.equal(fresh.getPerson(), null);
  fresh.savePerson(footballer);
  const plan = fresh.getProgramme()!;
  assert.equal(plan.person.name, footballer.name);
  assert.deepEqual(plan.person.sportAt, footballer.sportAt);
  assert.equal(plan.free.id, 'pre_football');
  assert.equal(plan.sessions[0].id, 'pre_football');
  assert.equal(session(plan, 'pre_football', now).position, 'standing');
}
