import { expect, test } from 'bun:test';

import { PAIN_ZONES } from '@/entities/leg-zone/relief';
import { EQUIPMENT, exerciseById, gentleDayToday, libraryDose, todayKey } from '@/entities/program';
import { PROTOCOLS_BY_ID } from '@/entities/protocols/routines';
import { urgentToday } from '@/entities/relief/safety';
import { kv } from '@/shared/lib/storage';

import { RELIEF_HOWS, reliefFor } from './pick';
import { homeChoice, sessionLocked, sessionOf } from './session';

test('protocols respect dose sides, using the named foot only for targeted relief', () => {
  for (const side of ['left', 'right', 'both', null] as const) {
    for (const { id } of Object.values(PROTOCOLS_BY_ID)) {
      const session = sessionOf({ kind: 'protocol', id }, { side, settling: false, equipmentMissing: [] });
      const targeted = (side === 'left' || side === 'right') && ['first_steps', 'flare', 'morning'].includes(id);
      if (id === 'morning') expect(session.seconds).toBe(targeted ? 140 : 280);
      if (id === 'first_steps') expect(session.seconds).toBe(120);
      if (id === 'flare') expect(session.seconds).toBe(180);
      for (const step of session.steps) {
        const perSide = libraryDose(exerciseById(step.exerciseId))!.perSide;
        expect(!!step.switchAtHalf).toBe(perSide && !targeted);
        expect(step.fixedSide).toBe(perSide && targeted ? side : undefined);
      }
    }
  }
});

test('zone relief splits the roll and straight calf holds but not the bilateral soleus stretch', () => {
  const session = sessionOf(reliefFor({ how: 'aching', zones: ['calf'], seatedOnly: false, gentle: false }),
    { side: 'left', settling: false, equipmentMissing: [] });
  expect(session.steps).toEqual([
    { exerciseId: 'calf_stretch_straight', seconds: 72, switchAtHalf: true },
    { exerciseId: 'calf_stretch_bent', seconds: 60, switchAtHalf: false },
    { exerciseId: 'foot_roll', seconds: 60, switchAtHalf: true },
  ]);
  expect(session.seconds).toBe(192);
});

test('Home keeps a chosen session until it locks and never bypasses a safety override', () => {
  const access = { entitled: false, looking: true, firstDone: false };
  const options = (gentle: boolean) => RELIEF_HOWS.map((key) => ({
    key,
    session: sessionOf(reliefFor({ how: key, zones: ['heel'], seatedOnly: false, gentle })),
  }));
  const returning = { ...access, firstDone: true };
  expect(homeChoice(options(false), 'aching', access)).toBe('aching');
  expect(homeChoice(options(false), 'at_work', returning)).toBe('first_steps');
  expect(homeChoice(options(false), 'at_work', { ...returning, entitled: true })).toBe('at_work');
  expect(homeChoice(options(true), 'flare', returning)).toBe('flare');
  expect(options(true).every(({ session }) => sessionLocked(session, returning))).toBe(true);
});

test('a first-week session without kit stays playable at each spot and shows the time it actually runs', () => {
  const limits = { settling: true, equipmentMissing: EQUIPMENT };
  for (const zone of PAIN_ZONES) {
    for (const how of RELIEF_HOWS) {
      const pick = reliefFor({ how, zones: [zone], seatedOnly: false, gentle: false });
      const { steps, seconds } = sessionOf(pick, limits);
      expect(steps.length).toBeGreaterThan(0);
      expect(seconds).toBe(steps.reduce((sum, step) => sum + step.seconds, 0));
      for (const step of steps) expect(['band_inversion', 'foot_roll', 'heel_raise_towel']).not.toContain(step.exerciseId);
    }
  }
});

test('a current red flag takes precedence over every session, not a saved rest preference', () => {
  for (const flag of ['calf', 'pop', 'diabetes']) {
    expect(urgentToday([flag], '2026-12-16', '2026-12-16')).toBe(true);
    expect(urgentToday([flag], '2026-12-15', '2026-12-16')).toBe(false);
  }
  expect(urgentToday(['fall'], '2026-12-16', '2026-12-16')).toBe(false);
});

test('a saved 1.1.6 rest day leaves a chosen paid session open for the one free credit', () => {
  const key = 'gentle-care/rest-on';
  const saved = kv.getString(key);
  try {
    kv.set(key, todayKey());
    const pick = reliefFor({ how: 'at_work', zones: ['heel'], seatedOnly: false, gentle: gentleDayToday() });
    expect(pick).toEqual({ kind: 'protocol', id: 'at_work' });
    const session = sessionOf(pick);
    const looking = { entitled: false, looking: true };
    expect(session.steps.length).toBeGreaterThan(0);
    expect(sessionLocked(session, { ...looking, firstDone: false })).toBe(false);
    expect(sessionLocked(session, { ...looking, firstDone: true })).toBe(true);
    expect(kv.getString(key)).toBe(todayKey());
  } finally {
    if (saved == null) kv.remove(key);
    else kv.set(key, saved);
  }
});
