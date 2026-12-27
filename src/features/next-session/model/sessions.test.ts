import { afterEach, expect, mock, test } from 'bun:test';

import { todayKey } from '@/entities/program';
import { openToEveryone } from '@/entities/protocols/routines';
import { getLanguage, translatorFor } from '@/shared/lib/i18n';
import { kv } from '@/shared/lib/storage';

const now = new Date(2026, 11, 28, 6).getTime();
const date = todayKey(now);
let until = Infinity;
let stop = false;
let doctorChecked = false;
let zones: string[] = [];
let side: 'left' | 'right' | 'both' | null = null;
const refresh = mock(async () => []);
mock.module('@/entities/notifications', () => ({ refresh }));
mock.module('./access', () => ({
  reminderAccess: (time = now) => ({
    intake: stop ? { safety: ['pop'], completedAt: now - 86400000, doctorChecked } : side ? { side } : null,
    zones,
    entitled: time < until,
    looking: until <= now,
  }),
}));
const { sessionWindow, sessionTarget, noteRoutineFinished, finishedMoment, scheduledSession } = await import('./sessions');
const { nextAsk, noteAsk, saveTimetable } = await import('./store');
const first = { moment: 'first_steps', days: [1], minutes: 420 } as const;
const run = { moment: 'pre_run' as const, days: [1, 3], minutes: 420 };

afterEach(() => {
  noteRoutineFinished(undefined, date);
  until = Infinity;
  stop = false;
  doctorChecked = false;
  zones = [];
  side = null;
  kv.remove('notifications/next-session');
  kv.remove('notifications/next-ask');
  kv.remove('notifications/next-ask-pending');
});

test('an interrupted first or third question survives the next finish, but a real answer consumes it', () => {
  const key = 'plan/sessions';
  const previous = kv.getString(key);
  const record = { source: 'library', exercises: [{ status: 'done' }] };
  const finish = (n: number) => {
    kv.set(key, JSON.stringify(Array(n).fill(record)));
    noteRoutineFinished('pre_run', date);
    return nextAsk();
  };
  try {
    expect(finish(1)).toBe(1);
    expect(kv.getNumber('notifications/next-ask')).toBeUndefined();
    expect(finish(2)).toBe(1);
    noteAsk(1);
    expect(nextAsk()).toBeNull();
    expect(finish(3)).toBe(3);
    saveTimetable(run);
    expect(nextAsk()).toBeNull();
    saveTimetable(null);
    expect(finish(4)).toBe(3);
    noteAsk(3);
    expect(finish(5)).toBeNull();
  } finally {
    if (previous == null) kv.remove(key);
    else kv.set(key, previous);
  }
});

test('a spot reminder follows the current selection and stands down on the last rep or removal', () => {
  saveTimetable({ ...run, moment: 'aching', days: [1] });
  zones = ['heel'];
  const t = translatorFor(getLanguage());
  const first = sessionWindow(now, 6).items[0];
  expect(first).toMatchObject({ moment: 'aching', at: 420, title: t('relief.card.zonesTitle') });
  expect(sessionTarget('aching', now)).toBe('aching');
  expect(scheduledSession('aching', now)?.session.steps[0].exerciseId).toBe('fascia_stretch');
  zones = ['soleus'];
  expect(scheduledSession('aching', now)?.session.steps[0].exerciseId).toBe('calf_stretch_bent');
  expect(sessionWindow(now, 6).items[0].body).not.toBe(first.body);
  expect(JSON.parse(kv.getString('notifications/next-session')!)).toEqual({ moment: 'aching', minutes: 420, days: [1] });
  stop = true;
  expect(sessionTarget('aching', now)).toBeNull();
  expect(sessionWindow(now, 6)).toEqual({ items: [], quietToday: true });
  stop = false;
  saveTimetable(null);
  expect(sessionWindow(now, 6).items).toEqual([]);
  expect(sessionTarget('aching', now)).toBeNull();
  saveTimetable({ ...run, moment: 'aching', days: [1] });
  noteRoutineFinished('pre_run', date);
  expect(finishedMoment()).toBe('pre_run');
  expect(sessionWindow(now, 6).items).toHaveLength(1);
  noteRoutineFinished('aching', date);
  expect(finishedMoment()).toBe('aching');
  expect(sessionWindow(now, 6)).toEqual({ items: [], quietToday: true });
  expect(sessionTarget('aching', now)).toBeNull();
  noteRoutineFinished('flare', date);
  expect(finishedMoment()).toBeNull();
});

test('unpaid spot scheduling and tap access follow the same rule as the player', () => {
  until = now;
  zones = ['heel'];
  saveTimetable({ ...run, moment: 'aching', days: [1] });
  const free = openToEveryone('aching');
  expect(sessionWindow(now, 6).items).toHaveLength(free ? 1 : 0);
  expect(sessionTarget('aching', now)).toBe(free ? 'aching' : null);
  stop = true;
  expect(sessionWindow(now, 6).items).toHaveLength(0);
  expect(sessionTarget('aching', now)).toBeNull();
});

test('the free morning reminder uses the full morning dose per foot, never the onboarding starter', () => {
  saveTimetable({ ...first, days: [1] });
  until = now;
  zones = ['calf'];
  const t = translatorFor(getLanguage());
  for (side of ['both', 'left', 'right'] as const) {
    const dose = side === 'both' ? { minutes: 4, seconds: 40 } : { minutes: 2, seconds: 20 };
    expect(sessionWindow(now, 6).items[0].body).toBe(t('quick.startDuration', { duration: t('quick.minutesSeconds', dose) }));
    expect(sessionTarget('first_steps', now)).toBe('first_steps_reminder');
  }
});

test('sport and strength reminders use their exact session duration, lead, access and one-tap route', () => {
  const t = translatorFor(getLanguage());
  for (const [moment, at, minutes, seconds] of [
    ['pre_gym', 400, 2, 58],
    ['pre_football', 390, 3, 1],
    ['pre_tennis', 390, 2, 50],
    ['at_work', 420, 2, 15],
    ['strength', 420, 15, 25],
  ] as const) {
    saveTimetable({ ...run, moment, days: [1] });
    until = Infinity;
    const { items } = sessionWindow(now, 6);
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({
      moment, at, dateKey: date, title: t(`relief.how.${moment}`),
      body: t('quick.startDuration', { duration: t('quick.minutesSeconds', { minutes, seconds }) }),
    });
    expect(sessionTarget(moment, now)).toBe(moment);
    until = now;
    expect(sessionTarget(moment, now)).toBeNull();
    expect(sessionWindow(now, 6).items).toEqual([]);
  }
});

test('a previous urgent answer still blocks sport until medical clearance, then only seated work is offered', () => {
  saveTimetable({ ...run, moment: 'pre_gym' });
  stop = true;
  expect(sessionWindow(now, 6)).toEqual({ items: [], quietToday: true });
  expect(sessionTarget('pre_gym', now)).toBeNull();
  doctorChecked = true;
  expect(sessionWindow(now, 6).items[0].title).toBe(translatorFor(getLanguage())('quick.flare.title'));
});

test('a selected Achilles zone changes the cool-down duration in the notification', () => {
  saveTimetable({ ...run, moment: 'post_run' });
  const original = sessionWindow(now, 6).items[0];
  zones = ['achilles'];
  const adapted = sessionWindow(now, 6).items[0];
  const t = translatorFor(getLanguage());
  expect(adapted.body).not.toBe(original.body);
  expect(adapted.body).toBe(t('quick.startDuration', { duration: t('quick.minutes', { count: 3 }) }));
});

test('the notification carries the same title, duration and target as the chosen session, only through confirmed access', () => {
  saveTimetable(run);
  until = new Date(2026, 11, 29).getTime();
  const t = translatorFor(getLanguage());
  const { items } = sessionWindow(now, 7);
  expect(items).toHaveLength(1);
  expect(items[0]).toMatchObject({ moment: 'pre_run', dateKey: date, at: 405, title: t('quick.preRun.title') });
  expect(items[0].body).toBe(t('quick.startDuration', { duration: t('quick.minutesSeconds', { minutes: 2, seconds: 29 }) }));
  expect(sessionTarget(items[0].moment, now)).toBe('pre_run');
  until = now;
  expect(sessionTarget('pre_run', now)).toBeNull();
  expect(sessionWindow(now, 7).items).toEqual([]);
});

test('an unpaid morning keeps its special route, a changed selection and a stop day never lead to the player', () => {
  until = now;
  saveTimetable({ ...first, days: [1] });
  expect(sessionWindow(now, 6).items[0]).toMatchObject({ moment: 'first_steps', dateKey: date, at: 420 });
  expect(sessionTarget('first_steps', now)).toBe('first_steps_reminder');
  expect(sessionTarget('at_work', now)).toBeNull();
  stop = true;
  expect(sessionWindow(now, 6)).toEqual({ items: [], quietToday: true });
  expect(sessionTarget('first_steps', now)).toBeNull();
});

test('completion stands down the matching push immediately, even before leaving the finish screen', () => {
  saveTimetable({ ...run, moment: 'at_work' });
  noteRoutineFinished('at_work', date);
  expect(refresh).toHaveBeenCalled();
  const window = sessionWindow(now, 6);
  expect(window.quietToday).toBe(true);
  expect(window.items.map(item => item.dateKey)).toEqual(['2026-12-30']);
  expect(sessionTarget('at_work', now)).toBeNull();
});
