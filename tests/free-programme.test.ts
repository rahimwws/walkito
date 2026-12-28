import { expect, test } from 'bun:test';

import { programmeFor, type Person } from '@/entities/programme';
import { freeSteps } from '@/pages/offer/model/free-steps';

import { basePerson } from './programme-people';

const now = new Date(2026, 11, 28, 5).getTime();
const cases: [string, Partial<Person>, string[]][] = [
  ['sore toes', { came: 'pain', where: ['toes'] }, ['sole_massage']],
  ['sore Achilles', { came: 'pain', where: ['achilles'] }, ['sole_massage']],
  ['numb feet with a ball', { came: 'pain', where: ['arch'], safety: ['numb'], kit: ['ball'] }, ['sole_massage']],
  ['on shift', { came: 'feet', job: 'cafe', kit: ['ball'] }, ['heel_raise_seated']],
  ['runner without pain', { came: 'run', sport: 'run', kit: ['ball'] }, ['foot_roll', 'sole_massage']],
];

for (const [name, answers, moves] of cases) {
  test(`free session after pain: ${name}`, () => {
    const programme = programmeFor({ ...basePerson, ...answers });
    expect(freeSteps(programme, false, now)).toBe(programme.free.steps);
    const retry = freeSteps(programme, true, now);
    expect(retry.map(step => step.exerciseId)).toEqual(moves);
    expect(retry.map(step => step.seconds)).toEqual(moves.map(() => 120 / moves.length));
    expect(programme.person.felt).toBeNull();
  });
}
