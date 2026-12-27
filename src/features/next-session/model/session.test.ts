import { expect, test } from 'bun:test';

import { PAIN_ZONES } from '@/entities/leg-zone/relief';
import { EQUIPMENT, exerciseById, gentleDayToday, libraryDose, todayKey } from '@/entities/program';
import { openToEveryone, PROTOCOLS_BY_ID } from '@/entities/protocols/routines';
import { seatedOnlyFor, urgentStop } from '@/entities/relief/safety';
import { kv } from '@/shared/lib/storage';
import { doseTimeline, moveKeys } from '@/shared/lib/exercise-dose';

import { RELIEF_HOWS, reliefFor } from './pick';
import { homeChoice, sessionLocked, sessionOf } from './session';

const sets = {
  pre_gym: ['march_heel_raise', 'ankle_rocks', 'split_squat', 'heel_raise_double'],
  pre_run: ['march_heel_raise', 'ankle_rocks', 'split_squat', 'pogo_hops'],
  pre_football: ['march_heel_raise', 'ankle_rocks', 'split_squat', 'side_hop_hold', 'star_reach', 'pogo_hops'],
  pre_tennis: ['march_heel_raise', 'ankle_rocks', 'split_step', 'side_hop_hold', 'star_reach'],
  at_work: ['heel_raise_double', 'big_toe_press', 'ankle_rocks'],
  strength: ['heel_raise_step', 'big_toe_press', 'split_squat', 'tibialis_raise'],
};
const firstWeek = { settling: true, equipmentMissing: EQUIPMENT, side: 'left' as const };

test('explicit sets keep their order and full doses in week one, including rests and changes of leg', () => {
  const seconds = { pre_gym: 177.6, pre_run: 149, pre_football: 181, pre_tennis: 170.2, at_work: 135, strength: 865.2 };
  for (const how of Object.keys(sets) as (keyof typeof sets)[]) {
    expect(RELIEF_HOWS).toContain(how);
    const facts = { how, zones: [], seatedOnly: false, gentle: false };
    const session = sessionOf(reliefFor(facts), firstWeek);
    expect(session.steps.map(step => step.exerciseId)).toEqual(sets[how]);
    expect(session.seconds).toBeCloseTo(seconds[how]);
    expect(session.steps.every(step => !step.fixedSide)).toBe(true);
    for (const override of [{ avoidLoad: true }, { gentle: true }, { seatedOnly: true }]) {
      expect(reliefFor({ ...facts, ...override })).toEqual({ kind: 'protocol', id: 'flare' });
    }
    if (how === 'strength') {
      for (const step of session.steps) expect(step.dose).toEqual(libraryDose(exerciseById(step.exerciseId))!);
    }
  }
  const run = sessionOf({ kind: 'protocol', id: 'pre_run' }, firstWeek);
  expect(run.steps[2].dose).toMatchObject({ sets: 1, reps: 5, perSide: true });
  expect(doseTimeline(run.steps[3].dose!).map(part => [part.kind, part.seconds])).toEqual([['work', 4], ['rest', 15], ['work', 4]]);
});

test('all five ankle warm-ups count full wall rocks per foot, with a separate switch', () => {
  for (const how of ['pre_gym', 'pre_run', 'at_work', 'pre_football', 'pre_tennis'] as const) {
    const session = sessionOf(reliefFor({ how, zones: [], seatedOnly: false, gentle: false }), firstWeek);
    const step = session.steps.find(move => move.exerciseId === 'ankle_rocks')!;
    const reps = how === 'pre_football' || how === 'pre_tennis' ? 6 : 8;
    expect(step.dose).toEqual({ sets: 1, perSide: true, reps, repSec: 2.5 });
    const [right, change, left] = doseTimeline(step.dose!);
    expect(right).toMatchObject({ kind: 'work', side: 'right', seconds: reps * 2.5 });
    expect(change).toMatchObject({ kind: 'switch', seconds: 5 });
    expect(left).toMatchObject({ kind: 'work', side: 'left', seconds: reps * 2.5 });
    expect(step.seconds).toBe(left.start + left.seconds);
  }
});

test('pain replaces every impact bout; numb feet also omit the one-leg reach', () => {
  for (const id of ['pre_run', 'pre_football', 'pre_tennis'] as const) {
    for (const protectedFeet of [false, true]) {
      const session = sessionOf({ kind: 'protocol', id }, { ...firstWeek, avoidImpact: !protectedFeet, protectedFeet });
      const ids = session.steps.map(step => step.exerciseId);
      expect(ids).toEqual(sets[id].filter(move => !protectedFeet || move !== 'star_reach')
        .map(move => ['side_hop_hold', 'pogo_hops', 'split_step'].includes(move) ? 'heel_raise_double' : move));
      expect(new Set(moveKeys(ids)).size).toBe(ids.length);
      for (const step of session.steps.filter(step => step.exerciseId === 'heel_raise_double')) {
        expect(step.switchAtHalf).toBe(false);
        expect(step.dose).toBeUndefined();
      }
    }
  }
});

test('a marked Achilles overrides mixed zones, the cool-down and the step in strength', () => {
  for (const how of RELIEF_HOWS) {
    const pick = reliefFor({ how, zones: ['calf', 'achilles'], seatedOnly: false, gentle: false });
    const session = sessionOf(pick, { ...firstWeek, achilles: true });
    const ids = session.steps.map(step => step.exerciseId);
    for (const id of ['calf_stretch_straight', 'calf_stretch_bent', 'heel_raise_step']) expect(ids).not.toContain(id);
    if (how === 'strength') {
      expect(ids[0]).toBe('heel_raise_plain');
      expect(session.steps[0].dose).toEqual(libraryDose(exerciseById('heel_raise_plain'))!);
    }
    if (how === 'aching' || how === 'first_steps' || how === 'post_run') {
      expect(ids).toEqual(['heel_raise_seated', 'heel_raise_double', 'heel_raise_hold']);
    }
  }
});

test('protocols respect dose sides, using the named foot only for targeted relief', () => {
  for (const side of ['left', 'right', 'both', null] as const) {
    for (const { id } of Object.values(PROTOCOLS_BY_ID)) {
      const session = sessionOf({ kind: 'protocol', id }, { side, settling: false, equipmentMissing: [] });
      const targeted = (side === 'left' || side === 'right') && ['first_steps', 'flare', 'morning'].includes(id);
      if (id === 'morning' || id === 'first_steps') expect(session.seconds).toBe(targeted ? 140 : 280);
      if (id === 'flare') expect(session.seconds).toBe(180);
      for (const step of session.steps) {
        const perSide = libraryDose(exerciseById(step.exerciseId))!.perSide;
        expect(!!step.switchAtHalf).toBe(perSide && !targeted);
        expect(step.fixedSide).toBe(perSide && targeted ? side : undefined);
      }
    }
  }
});

test('the no-zone onboarding starter keeps its three forty-second moves, unlike an explicit morning session', () => {
  const facts = { how: 'first_steps' as const, zones: [], seatedOnly: false, gentle: false };
  const pick = reliefFor(facts);
  for (const side of ['left', 'right', 'both', null] as const) {
    const starter = sessionOf(pick, { ...firstWeek, side, starter: true });
    expect(starter.steps.map(step => [step.exerciseId, step.seconds])).toEqual([
      ['fascia_stretch', 40], ['big_toe_lift', 40], ['short_foot_seated', 40],
    ]);
    expect(starter.seconds).toBe(120);
    const morning = sessionOf(pick, { ...firstWeek, side });
    expect(morning.steps).toEqual(sessionOf({ kind: 'protocol', id: 'morning' }, { ...firstWeek, side }).steps);
  }
  const gentle = sessionOf(reliefFor({ ...facts, gentle: true }), { ...firstWeek, starter: true });
  expect(gentle.pick).toEqual({ kind: 'protocol', id: 'flare' });
  expect(gentle.seconds).toBe(60);
});

test('flare gives the roll two minutes, leaving only the seated stretch without a ball', () => {
  const pick = { kind: 'protocol', id: 'flare' } as const;
  expect(sessionOf(pick).steps).toEqual([
    { exerciseId: 'foot_roll', seconds: 120, switchAtHalf: true },
    { exerciseId: 'fascia_stretch', seconds: 60, switchAtHalf: true },
  ]);
  expect(sessionOf(pick, firstWeek).steps).toEqual([
    { exerciseId: 'fascia_stretch', seconds: 60, fixedSide: 'left' },
  ]);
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
  expect(homeChoice(options(false), 'aching', returning)).toBe(openToEveryone('aching') ? 'aching' : 'first_steps');
  for (const { session } of options(true)) {
    expect(session.pick).toEqual({ kind: 'protocol', id: 'flare' });
    expect(sessionLocked(session, returning)).toBe(!openToEveryone('flare'));
  }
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
    const intake = { safety: [flag, 'numb'], completedAt: Date.parse('2026-12-15') };
    expect(urgentStop(intake)).toBe(true);
    const checked = { ...intake, doctorChecked: true };
    expect(urgentStop(checked)).toBe(false);
    expect(seatedOnlyFor(checked.safety)).toBe(true);
  }
  expect(urgentStop({ safety: ['fall', 'numb'] })).toBe(false);
  expect(urgentStop(null)).toBe(false);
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
