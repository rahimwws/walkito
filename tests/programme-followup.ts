import { mock, setSystemTime } from 'bun:test';
import assert from 'node:assert/strict';

import type { Person } from '@/entities/programme';
import { profiles } from './programme-people';

mock.module('@/entities/profile', () => ({ getIntake: () => null, useIntake: () => null }));
mock.module('@/shared/lib/analytics', () => ({ track() {} }));
mock.module('@/entities/health', () => ({ healthSignals() {}, todayHealthInputs() {} }));
const start = new Date(2026, 11, 28, 15).getTime();
setSystemTime(start);
const { kv } = await import('@/shared/lib/storage');
const {
  resetProgramState, startProgram, logPain, recordSession, todayDayNumber, todayKey, writeLog,
} = await import('@/entities/program');
const {
  atDay, getPerson, getProgramme, markedDays, programmeCopy, programmeFor, programmeStart, recounts, recordRecount, saveDailyZones, savePerson,
} = await import('@/entities/programme');
const { rateRelief } = await import('@/entities/relief');
const { homePrompt, answerPrompt, notePromptShown } = await import('@/features/next-session/model/home-prompt');
const { recountStatus } = await import('@/features/next-session/model/recount');
const { programmeSession } = await import('@/features/next-session/model/programme-session');
const { saveLoad } = await import('@/shared/lib/strength');
const runner: Person = { ...profiles[1].person, raceDate: null };
const day = (offset: number) => atDay(start, offset, 12 * 60);
const prompt = (offset: number, access = true) => homePrompt(getPerson()!, access, day(offset));
function reset(person = runner) {
  setSystemTime(start);
  kv.clearAll();
  resetProgramState();
  startProgram({ planLength: 84, progressionOffset: 0, focus: 'foot' }, start);
  savePerson(person);
}
function session(offset: number, overrides: Partial<Parameters<typeof recordSession>[0]> = {}) {
  const at = day(offset);
  recordSession({
    source: 'library', routineId: 'pre_run', minutes: 5, date: todayKey(at), completedAt: at,
    feedback: 'ok', inSessionPain: null, exercises: [{ id: 'ankle_rocks', status: 'done' }], ...overrides,
  });
}
function four(before: number) {
  for (const n of [7, 5, 3, 1]) session(before - n);
}
for (const i of [0, 2, 5]) {
  for (const zone of ['heel', 'arch', 'achilles', 'calf'] as const) {
    const person: Person = { ...profiles[i].person, raceDate: null, side: 'left', where: [zone] };
    const due = zone === 'heel' || zone === 'arch' ? 14 : 28;
    reset(person);
    four(14);
    if (due === 28) four(28);
    for (let n = 0; n < due; n++) assert.equal(prompt(n), null);
    assert.equal(prompt(due, false), null);
    assert.equal(prompt(due), 'restore');
    notePromptShown('restore', day(due));
    const calm = (offset: number) => programmeSession(getProgramme()!, 'strength_start', day(offset));
    const before = calm(due);
    assert.equal(answerPrompt('restore', 18, false, day(due)), null);
    assert.equal(answerPrompt('restore', 'hurt', true, day(due)), true);
    assert.deepEqual(getProgramme(), programmeFor(person));
    assert.deepEqual(recounts(), { counts: [], hurtAt: day(due) });
    for (const n of [due, due + 1]) {
      assert.equal(calm(n).position, 'seated');
      assert.deepEqual(calm(n).pick, { kind: 'protocol', id: 'flare' });
    }
    assert.deepEqual(calm(due + 2), before);
    four(due + 14);
    for (let n = due; n < due + 14; n++) assert.equal(prompt(n), null);
    assert.equal(prompt(due + 14), 'restore');
    assert.equal(answerPrompt('restore', 18, true, day(due + 14)), true);
    assert.deepEqual(getProgramme(), programmeFor({ ...person, where: [], side: null, raises: 18 }));
    assert.equal(programmeStart(), start);
    assert.deepEqual(recounts().counts, [{ value: person.raises, at: start }, { value: 18, at: day(due + 14) }]);
    assert.equal(recountStatus(getPerson()!, true, day(due + 14))?.previous, person.raises);
    assert.equal(prompt(due + 14), null);
    assert.equal(prompt(due + 41), null);
    assert.equal(prompt(due + 42), 'recount');
    assert.equal(answerPrompt('recount', 20, true, day(due + 42)), true);
    assert.equal(recountStatus(getPerson()!, true, day(due + 42))?.previous, 18);
  }
}

for (const i of [0, 2, 5]) {
  for (const count of [5, 14, 25]) {
    const person: Person = {
      ...profiles[i].person, raceDate: null, side: 'right', where: ['heel'], felt: 'worse', raises: null, kit: [],
    };
    reset(person);
    for (const n of [1, 2, 3]) session(n, { routineId: 'strength' });
    four(14);
    const single = i === 5 ? 'heel_raise_step' : 'heel_raise_plain';
    saveLoad({ id: single, reps: 10, lastReps: 9, pack: count > 20 ? 'none' : 'wear' });
    assert.equal(answerPrompt('restore', count, true, day(14)), true);
    const plan = getProgramme()!;
    assert.deepEqual(plan, programmeFor({ ...person, raises: count, where: [], side: null, felt: null }));
    const work = () => programmeSession(plan, 'strength', day(15)).steps[0];
    assert.equal(work().exerciseId, count < 10 ? 'heel_raise_double' : single);
    assert.equal(work().dose?.sets, 3);
    assert.equal(work().dose?.reps, 8);
    assert.equal(!!work().dose?.addWeight, count > 20);
    const copy = programmeCopy(plan, 'en', day(14));
    const row = copy.sessions.find(s => s.id === 'strength')!;
    assert.ok(copy.lines.includes(row.line));
    assert.ok(copy.lines.includes(`${count} raises today, recount in a month`));
    const weight = i === 5 ? 'dumbbell' : 'backpack';
    const load = count < 10 ? 'on two legs' : count <= 20 ? 'on one leg' : `with a ${weight}`;
    assert.ok(copy.why.includes(`${count} raises: ${load}, 3×8`));
    assert.match(row.week1!, count < 10 ? /two legs/ : count <= 20 ? /Raises .*3×8/ : new RegExp(weight));
    assert.match(row.week4!, /^Heel raises 3×\d+/);
    if (count > 20) assert.match(row.week4!, new RegExp(`heavier ${weight}`));
    assert.deepEqual(recountStatus(plan.person, true, day(14)), {
      value: count, previous: null, due: atDay(start, 42), action: 'wait', prompt: false,
    });
    if (count < 10) continue;
    setSystemTime(day(15));
    saveLoad({ id: single, reps: 6, lastReps: 8, pack: count > 20 ? 'wear' : 'none' });
    assert.equal(work().dose?.reps, 6);
    session(15, { routineId: 'strength', exercises: [{ id: single, status: 'done' }] });
    saveLoad({ id: single, reps: 9, lastReps: 8, pack: count > 20 ? 'wear' : 'none' });
    assert.equal(work().dose?.reps, 9);
  }
}
reset({ ...runner, raises: 14 });
four(14);
assert.equal(answerPrompt('restore', 19, true, day(14)), true);
assert.equal(getPerson()!.raises, 19);
assert.deepEqual(recounts().counts, [{ at: start, value: 14 }, { at: day(14), value: 19 }]);
assert.equal(recountStatus(getPerson()!, true, day(14))?.previous, 14);

reset();
for (let i = 0; i < 4; i++) session(11);
session(8, { source: 'test' });
session(9, { exercises: [] });
session(10, { exercises: [{ id: 'ankle_rocks', status: 'skipped' }] });
session(12);
session(13);
assert.equal(prompt(14), null);
session(14, { inSessionPain: 2 });
logPain(todayDayNumber(day(14)), 2, [], day(14), 'firstSteps');
assert.equal(prompt(14), 'restore');
assert.equal(answerPrompt('restore', 18, true, day(14)), true);
assert.deepEqual(recountStatus(getPerson()!, true, day(14)), {
  value: 18, previous: null, due: atDay(start, 42), action: 'wait', prompt: false,
});
assert.equal(prompt(42), 'recount');

const bad = day(14);
for (const report of [
  () => session(14, { inSessionPain: 3 }),
  () => session(14, { feedback: 'hard' }),
  () => logPain(todayDayNumber(bad), 3, [], bad, 'firstSteps'),
  () => writeLog(todayDayNumber(bad), { sessionEndedEarly: true }, bad),
  () => rateRelief('worse', todayKey(bad), bad, ['ankle_rocks']),
  () => recordRecount('strengthHurt', bad),
  () => recordRecount('sampleHurt', bad),
  () => recordRecount('hurt', bad),
  () => saveDailyZones(['heel'], bad),
]) {
  reset();
  four(14);
  assert.equal(prompt(14), 'restore');
  report();
  for (let n = 14; n <= 28; n++) {
    session(n);
    assert.equal(prompt(n), n < 28 ? null : 'restore');
  }
}
for (const restriction of [
  { safety: ['fall'] }, { safety: ['numb'], doctorChecked: true }, { safety: ['diabetes'], doctorChecked: true },
  { firstPain: 6 }, { sport: null, came: 'other' }, { where: [] },
] satisfies Partial<Person>[]) {
  reset({ ...runner, ...restriction });
  four(14);
  assert.equal(prompt(14), null);
}
reset({ ...runner, minutes: 2 });
four(14);
assert.equal(answerPrompt('restore', 'later', true, day(14)), true);
four(21);
assert.equal(prompt(20), null);
assert.equal(prompt(21), 'restore');
assert.equal(answerPrompt('restore', 11, true, day(21)), true);
assert.equal(getProgramme()!.sessions.length, 1);

reset();
kv.set('programme/daily-zones', JSON.stringify({ at: day(1), zones: ['calf'] }));
saveDailyZones(['calf'], day(2));
saveDailyZones(['calf'], day(2));
assert.equal(prompt(2), null);
saveDailyZones(['arch'], day(3));
assert.equal(prompt(3), null);
saveDailyZones(['calf'], day(3));
assert.equal(markedDays(day(3)).length, 3);
assert.equal(prompt(3, false), null);
assert.equal(prompt(3), 'calf');
assert.equal(prompt(14), 'calf');
assert.equal(prompt(15), null);
saveDailyZones(['calf'], day(15));
assert.equal(markedDays(day(15)).length, 3);
assert.equal(answerPrompt('calf', 'add', false, day(15)), null);
savePerson({ ...runner, safety: ['fall'] });
assert.equal(prompt(15), null);
assert.equal(answerPrompt('calf', 'add', true, day(15)), null);
savePerson({ ...runner, where: ['heel', 'arch', 'achilles'] });
assert.equal(prompt(15), null);
assert.equal(answerPrompt('calf', 'add', true, day(15)), null);
assert.deepEqual(getPerson()!.where, ['heel', 'arch', 'achilles']);
savePerson(runner);
assert.equal(answerPrompt('calf', 'add', true, day(15)), true);
assert.deepEqual(getProgramme(), programmeFor({ ...runner, where: ['heel', 'calf'] }));
assert.equal(prompt(16), null);
assert.equal(answerPrompt('calf', 'add', true, day(16)), null);

reset();
saveDailyZones(['heel'], day(1));
saveDailyZones(['calf'], day(2));
saveDailyZones(['arch'], day(3));
assert.equal(prompt(3), null);
for (const n of [4, 5, 6]) saveDailyZones(['heel'], day(n));
assert.equal(prompt(6), null);
for (const n of [7, 8, 9]) saveDailyZones(['arch', 'calf'], day(n));
assert.equal(prompt(9), 'arch');
assert.equal(answerPrompt('arch', 'later', true, day(9)), true);
assert.equal(prompt(9), null);
assert.equal(prompt(10), 'calf');
for (const n of [17, 18, 19]) saveDailyZones(['arch'], day(n));
assert.equal(prompt(22), null);
assert.equal(prompt(23), 'arch');

reset({ ...runner, raises: 16, firstPain: 2 });
four(28);
assert.equal(prompt(28), 'restore');
saveDailyZones(['calf'], day(26));
for (const n of [27, 28]) saveDailyZones(['calf', 'arch'], day(n));
assert.equal(prompt(28), 'calf');
notePromptShown('calf', day(28));
assert.equal(answerPrompt('calf', 'add', true, day(28)), true);
assert.equal(prompt(28), null);
assert.equal(prompt(29), 'recount');
notePromptShown('recount', day(29));
saveDailyZones(['arch'], day(29));
assert.equal(prompt(29), null);
assert.equal(prompt(30), 'arch');
kv.clearAll();
assert.equal(answerPrompt('arch', 'add', true, day(30)), null);
