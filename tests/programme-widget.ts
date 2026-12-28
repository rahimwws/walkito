import { mock, setSystemTime } from 'bun:test';
import assert from 'node:assert/strict';
import type { Person } from '@/entities/programme';
import type { WidgetEntry } from '@/features/home-widget/model/programme';
import { basePerson, profiles } from './programme-people';

const url = 'walkito:///';
let timeline: WidgetEntry[] = [];
let free = false;
let entitled = true;
mock.module('react-native', () => ({ AppState: { currentState: 'active' }, Platform: { OS: 'ios' } }));
mock.module('expo-linking', () => ({ createURL: () => url }));
mock.module('expo-widgets', () => ({ widgetsDirectory: 'test' }));
mock.module('@/features/home-widget/ui/daily-widget', () => ({
  DailyCheckWidget: {
    reload() {},
    getTimeline: async () => timeline,
    updateTimeline: (entries: WidgetEntry[]) => { timeline = entries; },
  },
}));
mock.module('@/features/home-widget/android/push', () => ({ pushAndroidWidget() {} }));
mock.module('@/entities/profile', () => ({ getIntake: () => null }));
mock.module('@/entities/purchase', () => ({ purchases: { entitled: () => entitled }, freeAvailable: () => free }));
mock.module('@/entities/health', () => ({ healthSignals() {}, todayHealthInputs() {} }));
mock.module('@/shared/lib/analytics', () => ({ track() {} }));

const now = new Date(2026, 11, 30, 8).getTime();
setSystemTime(now);
const { setLanguagePreference } = await import('@/shared/lib/i18n');
const { recordSession, todayKey } = await import('@/entities/program');
const { savePerson, atDay, programmeCopy, programmeFor } = await import('@/entities/programme');
const { currentSession, programmeOutlook, programmeSession } = await import('@/features/next-session/model/programme-session');
const { syncWidget, resetWidget } = await import('@/features/home-widget/model/sync');
const { saveWidgetProps, savedWidgetProps } = await import('@/features/home-widget/android/render');
const { programmeTimeline } = await import('@/features/home-widget/model/programme');
const sync = () => syncWidget(programmeOutlook);
function at(date = now) {
  const props = timeline.filter(e => e.date.getTime() <= date).at(-1)?.props;
  assert.ok(props && 'session' in props);
  return props;
}

setLanguagePreference('ru');
savePerson(profiles[2].person);
const raw = programmeTimeline(programmeOutlook()!, now, url, 'ru', false, 7);
assert.ok(!JSON.stringify(raw).includes('null'));
await sync();
assert.deepEqual(timeline, raw);
assert.deepEqual(at().session, { name: 'Перед футболом', when: 'Сегодня, 18:30 · 3 мин' });
assert.deepEqual(at().week.map(d => d.state), ['off', 'off', 'today', 'future', 'future', 'future', 'off']);
assert.ok(timeline.every(({ props }) => props.url === url && !('links' in props) && !('streak' in props)));
assert.equal(at(atDay(now, 1)).todayIndex, 3);
assert.equal(at(atDay(now, 4)).session.when, 'Завтра, 19:00 · 10 мин');
assert.equal(at(atDay(now, 5)).session.when, 'Сегодня, 19:00 · 10 мин');
assert.equal(at(atDay(now, 7)).session.name, 'Перед футболом');
assert.deepEqual(timeline.at(-1), { date: new Date(atDay(now, 8)), props: { url } });
saveWidgetProps(timeline);
assert.deepEqual(savedWidgetProps(atDay(now, 4)), at(atDay(now, 4)));
assert.deepEqual(savedWidgetProps(atDay(now, 8)), { url });

setLanguagePreference('en');
savePerson(profiles[0].person);
await sync();
assert.deepEqual(at().session, { name: 'Before a run', when: 'Tomorrow, 06:45 · 2 min' });
assert.equal(at(atDay(now, 1)).session.when, 'Today, 06:45 · 2 min');
assert.deepEqual(at(atDay(now, 1, 421)).session, { name: 'After a run', when: '3 min' });
savePerson({ ...profiles[0].person, sportAt: 'varies' });
await sync();
assert.deepEqual(at().session, { name: 'Before a run', when: '2 min' });
assert.ok(at().week.every(d => d.state === 'off'));

const held: Person = { ...basePerson, came: 'pain', where: ['heel'], safety: ['fall'], wakeAt: 480 };
free = true;
entitled = false;
savePerson(held);
await sync();
assert.deepEqual(timeline, [{ date: new Date(now), props: { url } }]);
const cleared = { ...held, doctorChecked: true };
savePerson(cleared);
setLanguagePreference('ru');
await sync();
assert.equal(programmeCopy(programmeFor(cleared), 'ru', now, true).words, 'Сначала 2 минуты в постели');
assert.equal(programmeCopy(programmeFor(cleared), 'ru', now).words, 'Сначала 5 минут в постели');
assert.equal(at().session.when, '2 мин');
savePerson(profiles[2].person);
await sync();
assert.deepEqual(at().session, { name: 'Перед футболом', when: '2 мин' });
entitled = true;
recordSession({
  date: todayKey(now), completedAt: now, source: 'library', routineId: 'pre_football',
  minutes: 3, exercises: [{ id: 'ankle_rocks', status: 'done' }], feedback: null, inSessionPain: null,
});
await sync();
assert.equal(at().week[2].state, 'done');
assert.equal(at().session.when, 'Завтра, 19:00 · 10 мин');
assert.equal(at(atDay(now, 1)).week[2].state, 'done');
const monday = atDay(now, 5, 16 * 60);
setSystemTime(monday);
const runner: Person = { ...profiles[0].person, sportAt: { days: [1, 4, 6], minutes: 480 } };
savePerson(runner);
const plan = programmeFor(runner);
const log = (routineId: string, skipped = false) => recordSession({
  date: todayKey(monday), completedAt: monday, source: 'library', routineId,
  minutes: 15, exercises: [{ id: 'heel_raise_double', status: 'done' }, { id: 'tibialis_raise', status: skipped ? 'skipped' : 'done' }],
  feedback: null, inSessionPain: null,
});
log('pre_run');
log('strength', true);
assert.equal(currentSession(plan, monday), 'strength');
await sync();
assert.equal(at(monday).week[1].state, 'future');
assert.equal(programmeOutlook()!.hero(monday).start, atDay(monday, 1, 480));
log('strength');
await sync();
for (const time of [monday, atDay(monday, 1)]) {
  assert.equal(currentSession(plan, time), 'pre_run');
  assert.equal(programmeOutlook()!.hero(time).start, atDay(monday, 3, 465));
  assert.equal(at(time).session.name, 'Перед пробежкой');
  assert.match(at(time).session.when, /07:45/);
  assert.equal(at(time).week[1].state, 'off');
  assert.equal(at(time).week[4].state, 'future');
  assert.deepEqual(programmeSession(plan, 'strength', time).pick, { kind: 'protocol', id: 'strength' });
}
await resetWidget();
assert.deepEqual(timeline.map(e => e.props), [{ url }]);
