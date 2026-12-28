import { mock, setSystemTime } from 'bun:test';
import assert from 'node:assert/strict';
import { kv } from '@/shared/lib/storage';
import { profiles } from './programme-people';

const scenario = process.argv[2];
const now = new Date(2026, 9, 19, 8).getTime();
setSystemTime(now);
const today = '2026-10-19';
const first = '2026-10-09';
const pause = Promise.withResolvers<void>();
const tables: Record<string, object[]> = {
  goals: [{ type: 'balance', status: 'active', since: first }],
  sessions: [1, 2, 3].map(id => ({
    id: `old-${id}`, source: 'plan', date: first, minutes: 5, completed_at: `${first}T10:0${id}:00Z`,
    routine_id: 'strength', feedback: 'ok', in_session_pain: 1,
  })),
  session_exercises: [1, 2, 3].map(id => ({ session_id: `old-${id}`, exercise_id: 'heel_raise_plain', status: 'done' })),
  checkins: [
    { date: first, pain_morning: 7 },
    { date: '2026-10-12', pain_morning: 4 },
    { date: today, pain_morning: 5, morning_stretch: true, entries: [{ score: 5, at: now - 1 }, { kind: 'flare', score: 6, at: now - 2 }] },
  ],
  tests: [{ taken_on: first, day_number: 1, calf_left: 18, calf_right: 20, balance_left: 30, balance_right: 28, arch_left: 9, arch_right: 8 }],
};
if (scenario === 'late start') tables.checkins = tables.checkins.slice(1, 2);
const writes: Record<string, Record<string, unknown>[]> = {};
let offline = scenario === 'offline';
const db = {
  auth: { getSession: () => ({ data: { session: { user: { id: 'returning' } } } }) },
  from: (table: string) => ({
    select() { return this; }, eq() { return this; }, order() { return this; },
    maybeSingle() {
      if (offline) throw new Error('offline');
      return { data: scenario === 'new' || table !== 'profiles' ? null : {
        weeks_started_on: scenario === 'late start' ? today : first, wake_minutes: 555,
      } };
    },
    async range() {
      await pause.promise;
      if (scenario === 'failed read' && table === 'tests') return { error: { code: 'network' } };
      return { data: tables[table] ?? [] };
    },
    upsert(rows: Record<string, unknown>[]) {
      if (offline) throw new Error('network');
      writes[table] = rows;
      return {};
    },
    delete() { return this; }, not() { return {}; }, update() { return this; },
  }),
};
mock.module('@/shared/lib/supabase', () => ({ supabase: db, currentUserId: () => 'returning', forgetIdentity() {} }));
const events: string[] = [];
mock.module('@/shared/lib/analytics', () => ({ track: (name: string) => events.push(name) }));
mock.module('@/shared/lib/appsflyer', () => ({ logAppsFlyerEvent() {} }));
mock.module('@/entities/foot-check', () => ({ setFootCheckMeasured() {} }));
mock.module('@/entities/health', () => ({ setBilateral() {} }));
mock.module('@/entities/profile', () => ({ saveIntake() {}, saveStory() {}, setProfileName() {}, getIntake() {}, syncEmailContext() {} }));
mock.module('@/entities/session', () => ({ completeOnboarding() {}, markFirstSession() {}, dropDayOneAsk() {}, requestDayOneStart() {} }));
const { setWakeMinutes } = await import('@/entities/notifications/model/wake');
const { saveReminderPreference } = await import('@/entities/notifications/model/reminder-prefs');
mock.module('@/entities/notifications', () => ({
  setWakeMinutes, setReminderEnabled: saveReminderPreference, setOfferPushes() {}, withholdOfferPushes() {},
  scheduledPushDates: () => ({ session: [], test: [] }),
}));
const { finish } = await import('@/pages/onboarding/v4/model/finish');
const { restorePlan, pushPlan } = await import('@/entities/program/sync');
const { recoveryNow } = await import('@/features/next-session/model/programme-recovery');
const { sessionLimits } = await import('@/features/next-session/limits');
const { latestPain } = await import('@/widgets/session-player/model/strength');
const { programState, sessions, logFor, logPain, goals, planSettings, retestResults, recordSession } = await import('@/entities/program');
const { saveDailyZones } = await import('@/entities/programme');
const { freeAvailable } = await import('@/entities/purchase/model/free-session');
const fell = scenario === 'after fall';
const score = scenario === 'no answer' || fell ? null : scenario === 'high pain' ? 8 : 3;
const person = { ...profiles[1].person, firstPain: score, reminders: false, ...(fell && { safety: ['fall'] as const, doctorChecked: true }) };
finish(person);
const settings = planSettings();
if (score != null) {
  const saved = JSON.parse(kv.getString('program/logs')!)['1'];
  assert.equal(saved.painMorning, score);
  assert.equal(saved.onboardingMorning, true);
}
const restored = !['session', 'home mark', 'edit during restore', 'new', 'failed read'].includes(scenario);

if (scenario === 'morning') {
  const react = await import('react');
  let background!: (state: string) => void;
  const cleanups: (() => void)[] = [];
  mock.module('react', () => ({
    ...react, useRef: (current: unknown) => ({ current }), useEffect: (run: () => () => void) => cleanups.push(run()),
    useSyncExternalStore: (_: unknown, read: () => unknown) => read(),
  }));
  mock.module('react-native', () => ({ AppState: { currentState: 'active', addEventListener(_: string, fn: typeof background) {
    background = fn;
    return { remove() {} };
  } } }));
  const { usePlanSync } = await import('@/app/providers/plan-sync');
  usePlanSync(true);
  background('background');
  await Bun.sleep(0);
  assert.deepEqual(writes, {});
  assert.equal(logFor(1)?.painMorning, 3);
  pause.resolve();
  await Bun.sleep(0);
  for (const cleanup of cleanups) cleanup();
  assert.equal(writes.profiles[0].weeks_started_on, first);
  assert.equal(writes.goals[0].since, first);
  assert.deepEqual(writes.checkins.map(row => [row.date, row.pain_morning]), [[first, 7], ['2026-10-12', 4], [today, 3]]);
} else {
  if (scenario === 'legacy') kv.remove('programme/person');
  const facts = { painSide: null, painZones: [], goalAnswer: null, sport: null };
  if (offline) {
    await assert.rejects(restorePlan(), /offline/);
    assert.equal(await pushPlan(facts), 'failed');
    assert.equal(logFor(1)?.painMorning, score);
    offline = false;
    setSystemTime(now + 86400000);
  }
  if (scenario === 'session') recordSession({ source: 'plan', date: today, minutes: 2, exercises: [], feedback: null, inSessionPain: null, completedAt: now });
  if (scenario === 'home mark') saveDailyZones(['heel']);
  const restoring = restorePlan();
  if (scenario === 'edit during restore') {
    await Bun.sleep(0);
    logPain(1, 0, [], now + 1, 'firstSteps');
  }
  pause.resolve();
  assert.equal(await restoring, restored);
  if (scenario === 'offline') {
    assert.equal(await pushPlan(facts), 'pushed');
    assert.equal(writes.checkins.find(row => row.date === today)?.pain_morning, score);
  }
}

if (restored) {
  assert.equal(events.includes('session_completed'), false);
  assert.equal(events.includes('morning_stretch_done'), false);
  mock.module('@/entities/purchase', () => ({ askForPlans() {}, finishFreeStart() {}, useLookingAround() {} }));
  const { dayOneWentWell } = await import('@/features/first-session/model/day-one');
  assert.equal(dayOneWentWell(), scenario === 'legacy');
  assert.equal(programState().startDate, first);
  assert.equal(sessions().length, 3);
  assert.equal(goals()[0].since, first);
  assert.equal(retestResults()[0].date, first);
  assert.equal(logFor(1)?.date, first);
  assert.equal(logFor(1)?.painMorning, scenario === 'late start' ? null : 7);
  assert.equal(logFor(4)?.painMorning, 4);
  assert.equal(logFor(11)?.painMorning, score ?? 5);
  assert.equal(logFor(11)?.morningStretchDone, scenario !== 'late start');
  assert.equal(logFor(11)?.painEntries?.length, scenario === 'late start' ? 1 : 2);
  if (scenario === 'legacy') {
    assert.equal(planSettings().reminderMinutes, 555);
    assert.equal(sessionLimits(null, now).settling, false);
    process.exit(0);
  }
  assert.deepEqual(planSettings(), settings);
  assert.deepEqual(recoveryNow(person, now), { records: [], latest: score, seated: fell || score === 8 });
  assert.equal(latestPain(null), score);
  const limits = sessionLimits(null, now);
  assert.equal(limits.settling, true);
  assert.equal(limits.avoidImpact, score != null);
  assert.equal(limits.avoidLoad, score === 8);
  assert.equal(sessionLimits(null, now + 7 * 86400000).settling, false);
  assert.equal(freeAvailable(), true);
  if (scenario === 'no answer') {
    logPain(11, 8, [], now + 1, 'firstSteps');
    assert.equal(recoveryNow(person, now + 1).seated, true);
    assert.equal(sessionLimits(null, now + 1).avoidLoad, true);
  }
} else {
  assert.equal(programState().startDate, today);
  assert.equal(sessions().length, scenario === 'session' ? 1 : 0);
  assert.equal(logFor(1)?.painMorning, scenario === 'edit during restore' ? 0 : 3);
  assert.equal(retestResults().length, 0);
}
assert.deepEqual(JSON.parse(kv.getString('programme/person')!), person);
assert.equal(kv.getNumber('programme/start'), now);
assert.equal(kv.getNumber('notify/wake-minutes'), 420);
assert.equal(kv.getBoolean('notifications/plan'), false);
assert.equal(planSettings().reminderMinutes, 435);
