import { expect, spyOn, test } from 'bun:test';

import * as routines from '@/entities/protocols/routines';
import { translatorFor } from '@/shared/lib/i18n';

import { RELIEF_HOWS } from './pick';
import { momentLabel, resolveMoment } from './resolve';
import {
  askAfter, completedOn, inHomeWindow, initialMinutes, leadMinutes, momentTiles, MOMENTS, occurrences, readTimetable, scheduledMoments, type Timetable,
} from './timetable';

const monday = (hour: number, minutes = 0) => new Date(2026, 11, 28, hour, minutes).getTime();
const schedule: Timetable = { moment: 'pre_run', minutes: 420, days: [1] };
const record = { source: 'library', date: '2026-12-28', routineId: 'pre_run', exercises: [{ status: 'done' }] };
const partial = { ...record, exercises: [...record.exercises, { status: 'skipped' }] };
const normal = { urgent: false, seatedOnly: false, gentle: false, entitled: true, looking: false };
const limits = { equipmentMissing: [], settling: true };

test('the moment grid follows new entries and their order, leaving pain answers off the timetable', () => {
  const extra = scheduledMoments(['pre_swim', ...RELIEF_HOWS] as const);
  expect(extra).toEqual(['pre_swim', ...MOMENTS]);
  expect(extra).toContain('aching');
  expect(extra).not.toContain('flare');
  expect(momentTiles(null, false, () => true).map(tile => tile.key)).not.toContain('aching');
  for (const key of ['first_steps', 'at_work', 'pre_run', 'post_run'] as const) expect(extra).toContain(key);
});

test('each completed option comes first within its access group, and a spot follows the relief switch', () => {
  const looking = { ...normal, entitled: false, looking: true, zones: ['heel'] as const };
  for (const mostRecent of MOMENTS) {
    expect(momentTiles(mostRecent, true, () => true)[0]).toEqual({ key: mostRecent, locked: false });
  }
  const rule = routines.openToEveryone;
  const toggle = spyOn(routines, 'openToEveryone');
  try {
    for (const enabled of [false, true]) {
      toggle.mockImplementation(id => rule(id, enabled));
      const tiles = momentTiles('aching', true, key => resolveMoment(key, looking, limits) != null);
      expect(tiles).toHaveLength(9);
      expect(tiles[0]).toEqual({ key: enabled ? 'aching' : 'first_steps', locked: false });
      expect(tiles[1]).toEqual({ key: enabled ? 'first_steps' : 'aching', locked: !enabled });
      expect(tiles.slice(2).every(tile => tile.locked)).toBe(true);
      expect(tiles.some(tile => String(tile.key) === 'flare')).toBe(false);
    }
  } finally {
    toggle.mockRestore();
  }
  expect(momentTiles('pre_gym', true, key => key === 'first_steps' || key === 'aching')
    .slice(0, 3).map(tile => tile.key)).toEqual(['first_steps', 'aching', 'pre_gym']);
});

test('spots have a localized name, never a stored body answer; no lead, no safety bypass', () => {
  const t = translatorFor('ru');
  expect(momentLabel(t, 'aching', ['heel'], true)).toBe('Пятка, как сегодня');
  expect(momentLabel(t, 'aching', ['heel', 'arch'])).toBe('Пятка, Свод стопы');
  expect(momentLabel(t, 'aching', [])).toBe(t('relief.card.zonesTitle'));
  expect(momentLabel(t, 'pre_run', ['heel'], true)).toBe(t('relief.how.pre_run'));
  const appointment = { ...schedule, moment: 'aching' as const };
  expect(readTimetable(JSON.stringify(appointment))).toEqual(appointment);
  expect(inHomeWindow(appointment, monday(6))).toBe(true);
  expect(occurrences(appointment, monday(6), 1)).toEqual([{ start: monday(7), fire: monday(7) }]);
  expect(resolveMoment('aching', { ...normal, zones: ['heel'], seatedOnly: true }, limits)?.id).toBe('flare');
  expect(resolveMoment('aching', { ...normal, zones: ['achilles'], avoidLoad: true }, limits)?.id).toBe('flare');
});

test('only a complete saved local schedule can drive Home or a notification', () => {
  expect(readTimetable(JSON.stringify(schedule))).toEqual(schedule);
  for (const fields of [{ days: [] }, { days: [7] }, { minutes: 1440 }, { minutes: -1 }, { moment: 'flare' }, { moment: 'unknown' }]) {
    expect(readTimetable(JSON.stringify({ ...schedule, ...fields }))).toBeNull();
  }
  expect(readTimetable('broken')).toBeNull();
});

test('the first refusal allows only a third full finish, never a partial session or a test', () => {
  expect(askAfter([partial, { ...record, source: 'test' }], undefined)).toBeNull();
  expect(askAfter([partial, { ...record, source: 'test' }, record], undefined)).toBe(1);
  expect(askAfter([record], 1)).toBeNull();
  expect(askAfter([record, partial, record], 1)).toBeNull();
  expect(askAfter([record, partial, record, record], 1)).toBe(3);
  expect(askAfter([record, record], 3)).toBeNull();
  expect(askAfter([record, record, record], 3)).toBeNull();
  expect(askAfter([record, record, record, record], 1)).toBeNull();
  expect(askAfter([], 3)).toBeNull();
});

test('upgrading with existing sessions still gets a first ask; a second is due only at three', () => {
  for (const count of [2, 3, 4, 20]) {
    const history = Array(count).fill(record);
    expect(askAfter(history, undefined)).toBe(1);
    expect(askAfter(history, 1)).toBe(count === 3 ? 3 : null);
  }
});

test('only the unset first-steps wheel outside the morning opens at seven', () => {
  for (const [hour, minute, expected] of [[3, 59, 420], [4, 0, 240], [10, 59, 659], [11, 0, 420], [16, 22, 420]]) {
    const now = new Date(monday(hour, minute));
    expect(initialMinutes('first_steps', now)).toBe(expected);
    for (const moment of MOMENTS) if (moment !== 'first_steps') expect(initialMinutes(moment, now)).toBe(hour * 60 + minute);
  }
});

test('already finished matches the intended or substituted routine, not just any activity', () => {
  expect(completedOn([{ ...record, source: 'plan' }], 'pre_run', 'pre_run', record.date)).toBe(true);
  expect(completedOn([record], 'pre_run', 'flare', record.date)).toBe(true);
  expect(completedOn([{ ...record, routineId: 'flare' }], 'pre_run', 'flare', record.date)).toBe(true);
  expect(completedOn([partial, { ...record, routineId: 'at_work' }], 'pre_run', 'pre_run', record.date)).toBe(false);
  expect(completedOn([record], 'pre_run', 'pre_run', '2026-12-29')).toBe(false);
});

test('lead belongs to the activity, not Home or the time a person picked', () => {
  expect(['first_steps', 'at_work', 'pre_run', 'post_run', 'pre_gym', 'pre_football', 'pre_tennis'].map(leadMinutes))
    .toEqual([0, 0, 15, 0, 20, 30, 30]);
  expect(occurrences(schedule, monday(6), 6)).toEqual([{ start: monday(7), fire: monday(6, 45) }]);
  expect(occurrences(schedule, monday(6, 45), 6)).toEqual([]);
  expect(occurrences(schedule, monday(8), 7)).toEqual([{ start: new Date(2027, 0, 4, 7).getTime(), fire: new Date(2027, 0, 4, 6, 45).getTime() }]);
  expect(inHomeWindow(schedule, monday(5) - 1)).toBe(false);
  expect(inHomeWindow(schedule, monday(5))).toBe(true);
  expect(inHomeWindow(schedule, monday(8))).toBe(true);
  expect(inHomeWindow(schedule, monday(8) + 1)).toBe(false);
  expect(inHomeWindow(schedule, monday(7) + 86_400_000)).toBe(false);
});

test('no free first-session credit for future appointments; no safety override opens paid work', () => {
  const looking = { ...normal, entitled: false, looking: true };
  expect(resolveMoment('first_steps', looking, limits)?.id).toBe('first_steps');
  expect(resolveMoment('pre_run', looking, limits)).toBeNull();
  expect(resolveMoment('pre_run', { ...looking, looking: false, gentle: true }, limits)).toBeNull();
  const gentle = { ...looking, gentle: true };
  for (const moment of ['first_steps', 'aching'] as const) {
    const selected = resolveMoment(moment, gentle, limits);
    if (routines.openToEveryone('flare')) expect(selected?.id).toBe('flare');
    else expect(selected).toBeNull();
  }
  for (const moment of MOMENTS) {
    expect(resolveMoment(moment, { ...normal, urgent: true }, limits)).toBeNull();
    expect(resolveMoment(moment, { ...normal, gentle: true }, limits)?.id).toBe('flare');
    expect(resolveMoment(moment, normal, limits)?.session.seconds).toBeGreaterThan(0);
  }
  expect(resolveMoment('at_work', { ...normal, seatedOnly: true }, limits)?.id).toBe('flare');
});
