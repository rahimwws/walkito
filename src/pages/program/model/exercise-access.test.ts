import { afterAll, beforeEach, expect, test } from 'bun:test';

import { exerciseById, logFor, programState, setProgramState, startProgram, writeLog } from '@/entities/program';
import { kv } from '@/shared/lib/storage';

import { exerciseAccess } from './exercise-access';

const start = new Date(`${logFor(1)?.date ?? '2026-12-01'}T09:00:00`);
const at = (n: number) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + n - 1, 9).getTime();
const intake = { completedAt: at(1), pain: ['heel'] };
const saved = {
  state: programState(),
  settings: kv.getString('plan/settings'),
  logs: Array.from({ length: 15 }, (_, i) => logFor(i + 1)),
};
const blank = { painEntries: [], painMorning: null };

beforeEach(() => {
  startProgram({ planLength: 84, progressionOffset: 0, focus: 'foot' }, at(1));
  kv.remove('plan/settings');
  saved.logs.forEach((_, i) => writeLog(i + 1, blank, at(i + 1)));
});

afterAll(() => {
  setProgramState(saved.state);
  if (saved.settings == null) kv.remove('plan/settings');
  else kv.set('plan/settings', saved.settings);
  saved.logs.forEach((log, i) => writeLog(i + 1, log ?? blank));
});

test('deliberate selections do not inherit automatic week-one and equipment filters', () => {
  kv.set('plan/settings', JSON.stringify({ equipmentMissing: ['towel', 'step', 'band'] }));
  for (const id of ['heel_raise_plain', 'heel_raise_towel', 'heel_drop_straight', 'band_inversion', 'hip_abduction']) {
    expect(exerciseAccess(exerciseById(id), intake, at(1))).toBe('play');
  }
});

test('the Achilles restriction is for suggestions, not a manual start; recent pain and numbness protect landings', () => {
  for (const id of ['heel_raise_step', 'calf_stretch_straight', 'calf_stretch_bent']) {
    expect(exerciseAccess(exerciseById(id), { ...intake, pain: ['achilles'] }, at(1))).toBe('play');
  }
  for (const id of ['side_hop_hold', 'split_step', 'pogo_hops', 'star_reach']) {
    const exercise = exerciseById(id);
    expect(exerciseAccess(exercise, { ...intake, morningPain: 2 }, at(1))).toBe('play');
    expect(exerciseAccess(exercise, { ...intake, morningPain: 3 }, at(1))).toBe(id === 'star_reach' ? 'play' : 'relief');
    expect(exerciseAccess(exercise, { ...intake, safety: ['numb'] }, at(1))).toBe('relief');
  }
});

test('urgent, seated and protected feet checks precede access', () => {
  for (const flag of ['calf', 'pop', 'diabetes']) {
    const reported = { ...intake, safety: [flag] };
    expect(exerciseAccess(exerciseById('fascia_stretch'), reported, at(1))).toBe('stop');
    expect(exerciseAccess(exerciseById('fascia_stretch'), reported, at(2))).toBe('stop');
    expect(exerciseAccess(exerciseById('heel_raise_plain'), reported, at(11))).toBe('stop');
    const checked = { ...reported, doctorChecked: true };
    expect(exerciseAccess(exerciseById('fascia_stretch'), checked, at(2))).toBe('play');
    expect(exerciseAccess(exerciseById('heel_raise_plain'), checked, at(11))).toBe('relief');
  }
  for (const id of ['pogo_hops', 'eyes_closed_stand']) {
    expect(exerciseAccess(exerciseById(id), { ...intake, safety: ['numb'] }, at(10))).toBe('relief');
  }
  kv.set('plan/settings', JSON.stringify({ seatedStart: true }));
  expect(exerciseAccess(exerciseById('tibialis_raise'), null, at(3))).toBe('relief');
  expect(exerciseAccess(exerciseById('hip_abduction'), null, at(3))).toBe('play');
  expect(exerciseAccess(exerciseById('tibialis_raise'), null, at(8))).toBe('play');
});

test('high pain blocks all work today and sole loads through week one until the latest reading improves', () => {
  const raise = exerciseById('heel_raise_double');
  const stretch = exerciseById('fascia_stretch');
  writeLog(1, { painMorning: 6 }, at(1));
  expect(exerciseAccess(stretch, intake, at(1))).toBe('relief');
  expect(exerciseAccess(stretch, intake, at(2))).toBe('play');
  expect(exerciseAccess(raise, intake, at(7))).toBe('relief');
  expect(exerciseAccess(raise, intake, at(8))).toBe('play');
  writeLog(2, { painMorning: 4 }, at(2));
  expect(exerciseAccess(raise, intake, at(3))).toBe('play');
});

test('picked hops need no quota of mornings but any reading above two in fourteen days rules them out', () => {
  const hops = exerciseById('pogo_hops');
  expect(exerciseAccess(hops, intake, at(1))).toBe('play');
  expect(exerciseAccess(hops, { ...intake, morningPain: 3 }, at(1))).toBe('relief');
  writeLog(1, { painEntries: [{ score: 3, kind: 'flare', at: at(1) }] }, at(1));
  writeLog(2, { painMorning: 2 }, at(2));
  expect(exerciseAccess(hops, intake, at(14))).toBe('relief');
  expect(exerciseAccess(hops, intake, at(15))).toBe('play');
});
