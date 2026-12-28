import { mock, setSystemTime } from 'bun:test';
import assert from 'node:assert/strict';

import type { Person } from '@/entities/programme';
import { profiles } from './programme-people';

mock.module('@/entities/profile', () => ({ getIntake: () => null }));
mock.module('@/shared/lib/analytics', () => ({ track() {} }));
mock.module('@/entities/health', () => ({ healthSignals() {}, todayHealthInputs() {} }));
const now = new Date(2026, 11, 28, 14).getTime();
setSystemTime(now);
const { startProgram, sessions, todayKey } = await import('@/entities/program');
const { programmeFor, sessionName, sessionTiles, savePerson, getProgramme, recordRecount, atDay } = await import('@/entities/programme');
const { extraWarmups, sessionFromGrid, programmeSession, currentSession } = await import('@/features/next-session/model/programme-session');
const { IMPACT_MOVES } = await import('@/shared/lib/exercise-dose');
startProgram({ planLength: 84, progressionOffset: 0, focus: 'foot' });
const all = ['pre_gym', 'pre_run', 'pre_football', 'pre_tennis', 'pre_basketball'] as const;
for (const { person, tiles } of profiles) {
  const plan = programmeFor(person);
  const extras = extraWarmups(plan, now, false);
  assert.deepEqual(extras, all.filter(id => !plan.tiles.includes(id) &&
    !(plan.tiles.includes('pre_run_calm') && id === `pre_${person.sport}`)));
  assert.deepEqual(sessionTiles(plan, []), tiles);
  assert.equal(sessionTiles(plan, ['heel'])[0], 'aching');
  for (const id of extras) {
    assert.equal(sessionFromGrid(plan, id, [], now, false), id);
    assert.ok(!plan.sessions.some(s => s.id === id));
    const session = programmeSession(plan, id, now);
    assert.deepEqual(session.pick, { kind: 'protocol', id });
    assert.ok(session.steps.length && session.seconds > 0);
    for (const zone of ['heel', 'achilles', 'toes', 'ball'] as const) {
      const sore = programmeFor({ ...person, where: [zone] });
      const moves = programmeSession(sore, id, now).steps;
      assert.deepEqual(moves, programmeSession(sore, 'pre_run_calm', now).steps);
      assert.ok(moves.every(move => !IMPACT_MOVES.has(move.exerciseId)));
      if (zone !== 'heel') assert.ok(moves.every(move => move.exerciseId !== 'fascia_stretch'));
      if (zone === 'achilles') assert.equal(moves[0].exerciseId, 'heel_raise_seated');
      assert.match(sessionName(sore, id, 'ru'), /спокойно/);
    }
    assert.match(sessionName(plan, id, 'en', ['achilles']), /calm/);
    assert.equal(programmeSession(plan, id, now, ['achilles']).steps[0].exerciseId, 'heel_raise_seated');
  }
  assert.deepEqual(plan, programmeFor(person));
  assert.equal(sessionFromGrid(plan, 'not-a-session', [], now, false), currentSession(plan, now));
  assert.deepEqual(extraWarmups(plan, now, true), []);
}

const football = profiles[2].person;
savePerson(football);
for (const change of [
  { safety: ['fall'] }, { safety: ['diabetes'], doctorChecked: true }, { safety: ['numb'] },
  { safety: ['pop'], doctorChecked: true }, { firstPain: 6 }, { felt: 'worse' },
] satisfies Partial<Person>[]) {
  const plan = programmeFor({ ...football, ...change });
  assert.deepEqual(extraWarmups(plan, now, false), []);
  assert.equal(sessionFromGrid(plan, 'pre_gym', [], now, false), currentSession(plan, now));
}
mock.module('react-native', () => ({ StyleSheet: { create: Object }, Modal: 'div' }));
mock.module('react-native-gesture-handler', () => ({ GestureHandlerRootView: 'div' }));
mock.module('@/shared/ui/root-modal', () => ({ FullScreenModal: 'div' }));
mock.module('@/widgets/session-player', () => ({ SessionView() {} }));
mock.module('@/features/next-session', () => ({ noteRoutineFinished() {} }));
mock.module('@/shared/config', () => ({ colors: {} }));
const { finishRoutine, timedPlaylist } = await import('@/widgets/routine-player/ui/routine-player');
const plan = getProgramme()!;
const hero = currentSession(plan, now);
const session = programmeSession(plan, 'pre_gym', now);
const steps = timedPlaylist(session.steps);
assert.equal(finishRoutine({ routineId: 'pre_gym', minutes: 3, steps }, todayKey(now), { early: false, skipped: [] }), true);
assert.equal(sessions().at(-1)?.routineId, 'pre_gym');
assert.deepEqual(sessions().at(-1)?.exercises.map(move => move.id), steps.map(move => move.exerciseId));
assert.deepEqual(getProgramme(), plan);
assert.equal(currentSession(plan, now), hero);
recordRecount('hurt', now);
assert.deepEqual(extraWarmups(plan, now, false), []);
assert.ok(extraWarmups(plan, atDay(now, 2), false).includes('pre_gym'));
