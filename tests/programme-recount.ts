import { mock, setSystemTime } from 'bun:test';
import assert from 'node:assert/strict';

import type { Person } from '@/entities/programme';
import { profiles } from './programme-people';

mock.module('@/entities/profile', () => ({ getIntake: () => null }));
mock.module('@/shared/lib/analytics', () => ({ track() {} }));
mock.module('@/entities/health', () => ({ healthSignals() {}, todayHealthInputs() {} }));
const start = new Date(2026, 11, 28, 16, 10).getTime();
setSystemTime(start);
const { kv } = await import('@/shared/lib/storage');
const { logPain, recordSession, sessions, startProgram, todayKey } = await import('@/entities/program');
const { atDay, getPerson, programmeFor, programmeStart, recordRecount, recounts } = await import('@/entities/programme');
const { rateRelief } = await import('@/entities/relief');
const { programmeSession } = await import('@/features/next-session/model/programme-session');
const { recountStatus } = await import('@/features/next-session/model/recount');
const { saveLoad } = await import('@/shared/lib/strength');

const runner: Person = { ...profiles[0].person, raceDate: null };
const day = (n: number) => atDay(start, n);
const active = (person: Person, offset: number, entitled = true) => recountStatus(person, entitled, day(offset));
kv.set('programme/person', JSON.stringify(runner));
kv.set('programme/start', start);
startProgram({ planLength: 84, progressionOffset: 0, focus: 'foot' });
assert.equal(programmeStart(), start);
assert.equal(todayKey(day(28)), '2027-01-25');
for (let i = 0; i <= 28; i++) {
  const ready = i === 28;
  assert.deepEqual(active(getPerson()!, i), {
    value: 14, previous: null, due: day(28), action: ready ? 'count' : 'wait', prompt: ready,
  });
  assert.equal(active({ ...runner, raises: null }, i), null);
  assert.equal(active({ ...runner, raises: 0 }, i)?.value, 0);
  assert.equal(active({ ...runner, safety: ['numb'], doctorChecked: true }, i)?.prompt, false);
  assert.equal(active({ ...runner, safety: ['fall'] }, i)?.prompt, false);
  assert.equal(active({ ...runner, firstPain: 7 }, i)?.prompt, false);
  assert.equal(active(runner, i, false)?.action, ready ? 'unlock' : 'wait');
  assert.equal(active(runner, i, false)?.prompt, false);
}
assert.equal(recountStatus(runner, true, day(28) - 1)?.prompt, false);
setSystemTime(day(28));
recordRecount('later');
assert.equal(active(runner, 28)?.action, 'count');
assert.equal(active(runner, 34)?.prompt, false);
assert.equal(active(runner, 35)?.prompt, true);
const plan = programmeFor(runner);
const strength = (n: number) => programmeSession(plan, 'strength', day(n));
saveLoad({ id: 'heel_raise_plain', lastReps: 8, reps: 10, pack: 'none' });
const before = strength(28);
recordRecount(19);
assert.deepEqual(active(runner, 28), { value: 19, previous: 14, action: 'wait', prompt: false, due: day(56) });
assert.equal(active(runner, 56)?.prompt, true);
recordRecount(4, day(56));
assert.equal(active(runner, 56)?.previous, 19);
assert.equal(active(runner, 56)?.due, day(84));
assert.deepEqual(recounts().counts, [{ at: start, value: 14 }, { at: day(28), value: 19 }, { at: day(56), value: 4 }]);
assert.deepEqual(strength(56), before);
assert.equal(getPerson()!.raises, 14);
assert.equal(sessions().length, 0);

kv.remove('programme/recounts');
recordRecount('hurt');
assert.deepEqual(recounts().counts, []);
assert.equal(active(runner, 28)?.action, 'hold');
assert.equal(active(runner, 29)?.action, 'hold');
assert.equal(active(runner, 30)?.action, 'count');
assert.deepEqual(strength(28).pick, { kind: 'protocol', id: 'flare' });
assert.deepEqual(strength(29).steps.map(s => s.exerciseId), ['sole_massage']);
assert.equal(programmeSession(plan, 'pre_run', day(28)).position, 'seated');
assert.deepEqual(strength(30), before);
assert.equal(sessions().length, 0);
assert.equal(getPerson()!.raises, 14);
kv.remove('programme/recounts');

logPain(28, 5, ['heel'], day(27), 'firstSteps');
assert.equal(active(runner, 28)?.action, 'hold');
logPain(29, 4, ['heel'], day(28), 'firstSteps');
assert.equal(active(runner, 28)?.action, 'count');
rateRelief('worse', todayKey(day(28)), day(28), ['ankle_rocks']);
assert.equal(active(runner, 29)?.action, 'hold');
assert.equal(active(runner, 30)?.action, 'count');
const finish = (n: number, feedback: 'hard' | 'ok', inSessionPain: number | null = null) => {
  const at = day(n) + 3600000;
  recordSession({
    date: todayKey(at), completedAt: at, source: 'library', routineId: n % 2 ? 'strength' : 'strength_start',
    minutes: 15, exercises: [{ id: 'heel_raise_plain', status: 'done' }], feedback, inSessionPain,
  });
};
finish(31, 'ok');
assert.equal(active(runner, 32)?.action, 'hold');
assert.equal(active(runner, 33)?.action, 'count');
finish(34, 'hard');
assert.equal(active(runner, 36)?.action, 'hold');
finish(37, 'ok', 5);
assert.equal(active(runner, 39)?.action, 'hold');
finish(40, 'ok', 3);
assert.equal(active(runner, 42)?.action, 'count');
recordRecount('strengthHurt', day(40) + 3500000);
assert.equal(active(runner, 42)?.action, 'hold');
finish(43, 'ok');
assert.equal(active(runner, 45)?.action, 'count');
