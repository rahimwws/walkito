import { mock, setSystemTime } from 'bun:test';
import assert from 'node:assert/strict';

import type { Person, Programme, SessionId } from '@/entities/programme';
import { profiles } from './programme-people';

mock.module('@/entities/profile', () => ({ getIntake: () => null, useIntake: () => null }));
mock.module('@/shared/lib/analytics', () => ({ track() {} }));
mock.module('@/entities/health', () => ({ healthSignals() {}, todayHealthInputs() {} }));
const start = new Date(2026, 11, 14, 5).getTime();
setSystemTime(start);
const { kv } = await import('@/shared/lib/storage');
const { startProgram, sessions, recordSession, todayKey } = await import('@/entities/program');
const {
  atDay, dailyZones, getPerson, getProgramme, programmeCopy, programmeFor, programmeStart, savePerson, sessionName,
  sessionTiles, stopHeld,
} = await import('@/entities/programme');
const { currentZones, saveProgrammeZones, saveZones } = await import('@/features/next-session/zones');
const { currentSession, programmeOutlook, programmeSession } = await import('@/features/next-session/model/programme-session');
const { programmeReminders } = await import('@/features/next-session/model/programme-reminders');
const { saveLoad, strengthWork, trainingStage } = await import('@/shared/lib/strength');
const { IMPACT_MOVES } = await import('@/shared/lib/exercise-dose');
const { freeSteps } = await import('@/pages/offer/model/free-steps');
const { programmeArt } = await import('@/pages/relief/model/programme-art');
const now = atDay(start, 16, 23 * 60 + 55);
const tomorrow = atDay(now, 1);
const back = atDay(now, 2);
const reminders = (programme: Programme, paid = false) => programmeReminders(programme, {
  started: start, now: start, days: 7, language: 'ru', free: 'ready', finishedAt: null,
  entitled: () => paid, done: () => false,
  minutes: (s, at) => Math.round(programmeSession(programme, s.id, at, []).seconds / 60),
});
const ids = (programme: Programme, id: SessionId, at: number) =>
  programmeSession(programme, id, at).steps.map(step => step.exerciseId);
saveZones(['calf']);
assert.deepEqual(currentZones(), ['calf']);
saveZones([]);
assert.deepEqual(currentZones(), []);
assert.deepEqual(dailyZones(start), []);
startProgram({ planLength: 84, progressionOffset: 0, focus: 'foot' });
saveLoad({ id: 'heel_raise_step', reps: 12, lastReps: 10, pack: 'wear' });
const stored = kv.getString('strength/heel_raise_step');
for (const index of [2, 0, 5, 6, 7]) {
  const person = profiles[index].person;
  for (const zone of ['calf', 'achilles'] as const) {
    kv.remove('programme/daily-zones');
    savePerson(person);
    const plan = getProgramme()!;
    const lead = currentSession(plan, now);
    const before = [now, tomorrow, back].map(at => ({
      hero: currentSession(plan, at), widget: programmeOutlook()!.hero(at),
      copy: programmeCopy(plan, 'ru', at), names: plan.sessions.map(s => sessionName(plan, s.id, 'en')),
      moves: plan.tiles.map(id => programmeSession(plan, id, at)),
    }));
    const schedule = reminders(plan, true);
    saveZones([zone], now);
    assert.deepEqual(getPerson(), person);
    assert.deepEqual(getProgramme(), plan);
    assert.equal(currentSession(getProgramme()!, now), lead);
    assert.deepEqual(reminders(getProgramme()!, true), schedule);
    assert.deepEqual(dailyZones(now, true), [zone]);
    assert.deepEqual(dailyZones(tomorrow, true), []);
    assert.deepEqual(dailyZones(back - 1), [zone]);
    for (const [offset, at] of [now, tomorrow, back].entries()) {
      const p = getProgramme()!;
      const marks = dailyZones(at);
      const tiles = sessionTiles(p, marks);
      const original = before[offset];
      assert.equal(currentSession(p, at), original.hero);
      assert.deepEqual(programmeOutlook()!.hero(at), original.widget);
      assert.deepEqual(programmeCopy(p, 'ru', at), original.copy);
      assert.deepEqual(p.sessions.map(s => sessionName(p, s.id, 'en')), original.names);
      if (offset === 2) {
        assert.deepEqual(marks, []);
        assert.deepEqual(tiles, plan.tiles);
        assert.deepEqual(tiles.map(id => programmeSession(p, id, at)), original.moves);
        continue;
      }
      assert.equal(tiles[0], 'aching');
      assert.equal(tiles.filter(id => id === 'aching').length, 1);
      assert.equal(sessionName(p, 'aching', 'ru', marks), zone === 'calf' ? 'Икра' : 'Ахилл');
      const relief = programmeSession(p, 'aching', at);
      assert.equal(relief.pick.kind, 'zones');
      const movement = zone === 'calf' ? 'calf_stretch_straight' : 'heel_raise_seated';
      assert.equal(relief.steps[0].exerciseId, movement);
      assert.deepEqual(programmeArt(p, { id: 'aching', steps: relief.steps }, at), { movement });
      for (const id of tiles) {
        const session = programmeSession(p, id, at);
        assert.ok(session.steps.length);
        assert.equal(session.softened, true);
        for (const step of session.steps) {
          assert.ok(!IMPACT_MOVES.has(step.exerciseId));
          assert.equal(strengthWork(step.exerciseId, step.dose), null);
          if (zone === 'achilles') assert.doesNotMatch(step.exerciseId, /stretch|heel_raise_(step|towel)/);
        }
        if (id === 'strength' || id === 'strength_start') {
          assert.deepEqual(session.pick, { kind: 'protocol', id });
          assert.deepEqual(ids(p, id, at), ['heel_raise_double', 'short_foot_seated']);
        }
      }
      const sample = freeSteps(p, false, at);
      assert.equal(sample.reduce((sum, step) => sum + step.seconds, 0), 120);
      assert.ok(sample.every(step => !IMPACT_MOVES.has(step.exerciseId)));
    }
    assert.equal(kv.getString('strength/heel_raise_step'), stored);
  }
}

const football = profiles[2].person;
savePerson(football);
saveProgrammeZones(['heel']);
assert.deepEqual(getProgramme(), programmeFor({ ...football, where: ['heel'] }));
saveProgrammeZones([]);
assert.deepEqual(getProgramme(), programmeFor(football));
assert.equal(programmeStart(), start);
const heel = profiles[6].person;
assert.equal(reminders(programmeFor(heel))[0].body, 'Ещё до первого шага, прямо в постели.');
assert.equal(reminders(programmeFor({ ...heel, where: ['heel', 'achilles'] }))[0].body, 'Две минуты, и первое сделано.');
const danger: Person = { ...football, safety: ['calf'] };
savePerson(danger);
saveZones(['calf'], now);
assert.ok(stopHeld(getPerson()));
assert.deepEqual(reminders(getProgramme()!), []);
const seated = programmeFor({ ...football, safety: ['numb'], doctorChecked: true });
assert.equal(programmeSession(seated, 'pre_football', now).position, 'seated');
assert.deepEqual(ids(seated, 'strength', now), ['heel_raise_seated', 'short_foot_seated']);
const short = programmeFor({ ...football, minutes: 2 });
assert.equal(short.sessions.length, 1);
assert.equal(freeSteps(short, false, now).reduce((sum, step) => sum + step.seconds, 0), 120);
saveZones(['toes'], now);
assert.ok(!ids(programmeFor(heel), 'post_run', now).includes('fascia_stretch'));
saveZones(['calf'], now);
assert.ok(!ids(programmeFor({ ...heel, where: ['achilles'] }), 'aching', now).some(id => id.includes('stretch')));
saveZones(['achilles'], tomorrow);
assert.deepEqual(dailyZones(back), ['achilles']);
assert.deepEqual(dailyZones(atDay(now, 3)), []);

savePerson(football);
const record = (offset: number, softened = false) => {
  const completedAt = atDay(now, offset, 600);
  recordSession({
    routineId: 'strength', source: 'library', date: todayKey(completedAt), minutes: 5, completedAt, softened,
    exercises: [{ id: 'heel_raise_double', status: 'done' }], feedback: 'easy', inSessionPain: null,
  });
};
record(-4);
record(-2);
record(0, true);
assert.equal(trainingStage(sessions(), null), 0);
assert.equal(ids(getProgramme()!, 'strength', atDay(now, 3))[0], 'heel_raise_double');
record(3);
assert.equal(trainingStage(sessions(), null), 1);
assert.equal(ids(getProgramme()!, 'strength', atDay(now, 4))[0], 'heel_raise_plain');

const check = atDay(now, 12);
record(5);
record(7);
for (let i = 0; i < 5; i++) {
  const completedAt = atDay(check, i - 5);
  recordSession({
    routineId: 'strength_start', source: 'library', date: todayKey(completedAt), minutes: 5, completedAt,
    exercises: [{ id: 'heel_raise_double', status: 'done' }], feedback: 'easy', inSessionPain: null,
  });
}
saveLoad({ id: 'heel_raise_plain', lastReps: 8, reps: 10, pack: 'none' });
const savedHeel = { ...heel, firstPain: 3 };
for (const [person, marks, softer] of [
  [savedHeel, ['heel'], false],
  [{ ...savedHeel, where: ['achilles'] }, ['achilles'], false],
  [savedHeel, ['heel', 'calf'], true],
  [football, ['calf'], true],
] as const) {
  savePerson(person);
  const p = getProgramme()!;
  const id = p.sessions.find(s => s.role === 'strength')!.id;
  const history = sessions().filter(s => s.routineId === id);
  assert.equal(trainingStage(history, null), 1);
  const normal = programmeSession(p, id, check, []);
  assert.equal(normal.steps[0].exerciseId, 'heel_raise_plain');
  assert.equal(normal.steps[0].dose?.reps, 10);
  saveZones(marks, check);
  assert.equal(sessionTiles(p, dailyZones(check))[0], 'aching');
  assert.equal(programmeSession(p, 'aching', check).pick.kind, 'zones');
  for (const day of [check, atDay(check, 1)]) {
    const session = programmeSession(p, id, day);
    assert.equal(!!session.softened, softer);
    if (softer) assert.deepEqual(ids(p, id, day), ['heel_raise_double', 'short_foot_seated']);
    else assert.deepEqual(session, normal);
    assert.equal(freeSteps(p, false, day) === p.free.steps, !softer);
    const done = { ...history[0], date: todayKey(day), softened: session.softened };
    assert.equal(trainingStage([...history, done], null), softer ? 1 : 2);
  }
  assert.deepEqual(programmeSession(p, id, atDay(check, 2)), normal);
}

mock.module('@/features/next-session', () => ({ programmeSession }));
const { routineLines } = await import('@/pages/offer/model/routine-lines');
const { exerciseById } = await import('@/entities/program');
const titles = (moves: readonly string[]) => moves.map(move => exerciseById(move).title);
const game = programmeFor(football);
const care = programmeFor(heel);
saveZones(['calf'], check);
const calf = titles(['calf_stretch_straight', 'calf_stretch_bent', 'sole_massage']);
assert.deepEqual(titles(ids(game, 'aching', check)), calf);
assert.deepEqual(routineLines(game, 'aching', check), calf);
assert.deepEqual(routineLines(care, 'aching', check), titles(['calf_stretch_straight', 'calf_stretch_bent', 'foot_roll']));
assert.deepEqual(routineLines(game, 'aching', atDay(check, 1)), calf);
assert.deepEqual(routineLines(game, 'pre_football', check), titles(ids(game, 'pre_football', atDay(check, 2))));
assert.deepEqual(routineLines(care, 'aching', atDay(check, 2)), titles(ids(care, 'aching', atDay(check, 2))));
