import { expect, test } from 'bun:test';

import { PAIN_ZONES } from '@/entities/leg-zone/relief';
import { EQUIPMENT, gentleDayToday, todayKey } from '@/entities/program';
import { urgentToday } from '@/entities/relief/safety';
import { kv } from '@/shared/lib/storage';

import { RELIEF_HOWS, reliefFor } from './pick';
import { homeChoice, sessionLocked, sessionOf } from './session';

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
