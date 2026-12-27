import { expect, test } from 'bun:test';

import { EMPTY_DELIVERY, QUIET_FROM_MINUTES, recordSent } from './limits';
import { personalWindow, preferPersonal } from './personal-window';
import { PLAN_KIND, reminderTarget } from './relief-reminders';
import type { PlannedItem } from './scheduler';

const session: PlannedItem = { kind: 'session', moment: 'pre_run', dateKey: '2026-12-22', at: 465, title: '', body: '' };

test('the chosen session replaces general nudges and first-week pushes only on that date', () => {
  const other = { ...session, dateKey: '2026-12-23', kind: 'trial' as const };
  const general: PlannedItem[] = [other, { ...session, kind: 'trial' }, { ...session, kind: 'checkin' }];
  expect(preferPersonal([session], general)).toEqual([session, other]);
  expect(preferPersonal([], general)).toEqual(general);
});

test('personal reminders respect actual sends, quiet hours, pauses, renewal days and weekly capacity', () => {
  expect(personalWindow([session, session], EMPTY_DELIVERY, [])).toEqual([session]);
  expect(personalWindow([session], recordSent(EMPTY_DELIVERY, 'checkin', session.dateKey), [])).toEqual([]);
  expect(personalWindow([session], EMPTY_DELIVERY, [session.dateKey])).toEqual([]);
  expect(personalWindow([{ ...session, at: QUIET_FROM_MINUTES }], EMPTY_DELIVERY, [])).toEqual([]);
  expect(personalWindow([session], { ...EMPTY_DELIVERY, unopenedStreak: 7 }, [])).toEqual([]);
  const week = Array.from({ length: 7 }, (_, index) => ({ ...session, dateKey: `2026-12-${22 + index}` }));
  expect(personalWindow(week, EMPTY_DELIVERY, [])).toEqual(week.slice(0, 5));
});

test('a plan payload can request only an explicitly recognised moment; old session pushes stay inert', () => {
  const target = (moment: unknown) => reminderTarget({ kind: PLAN_KIND, notification: 'session', moment }, () => null, key => key === 'pre_run');
  expect(target('pre_run')).toEqual({ moment: 'pre_run' });
  for (const value of [undefined, {}, 'constructor', 'aching', 'offer']) expect(target(value)).toBeNull();
});
