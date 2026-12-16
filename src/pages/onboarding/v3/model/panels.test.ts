import { expect, test } from 'bun:test';

import { applies } from './flow';
import { INTAKE_SCREENS, INTAKE_SEED } from './intake-screens';
import { panelsFor } from './panels';
import type { V3Answers } from './steps';

const walk = { ...INTAKE_SEED, pain: ['heel'], morningPain: '5', safety: ['none'], role: ['walking'] };
const panels = (answers: V3Answers) =>
  INTAKE_SCREENS.filter((step) => applies(step, answers)).flatMap(({ key }) => panelsFor(key, answers));

test('the grouped intake keeps each question and its follow-up in order', () => {
  expect(panels(walk)).toEqual([
    'welcome', 'pain', 'side', 'morningPain', 'duration', 'starting-point', 'safety', 'tried', 'proof-research',
    'hands-on', 'first-move', 'reward', 'goals', 'role', 'day', 'toe', 'bunion', 'name', 'wake',
    'equipment', 'source', 'plan-reveal',
  ]);
  expect(panelsFor('role', { role: ['running'] })).toEqual(['role', 'runner']);
  expect(panelsFor('role', { role: ['both'] })).toEqual(['role', 'runner']);
  expect(panelsFor('role', { role: ['feet'] })).toEqual(['role']);
});

test('the equipment panel replaces the schedule prompts even with saved answers', () => {
  expect(panelsFor('planDays', { planDays: ['days3'], planMinutes: ['min10'] })).toEqual(['equipment']);
  expect(panelsFor('planDays', {})).toEqual(['equipment']);
});

test('the no-pain path keeps the safety check and the review', () => {
  const path = panels({ ...walk, pain: ['none'] });
  expect(path.slice(1, 5)).toEqual(['pain', 'starting-point', 'safety', 'proof-research']);
});

test('pausing movement also skips the separate bunion screen', () => {
  for (const answers of [{ ...walk, morningPain: '6' }, { ...walk, safety: ['numb'] }, { ...walk, 'hands-on': ['later'] }]) {
    const path = panels(answers);
    expect(path).not.toContain('first-move');
    expect(path).not.toContain('toe');
    expect(path).not.toContain('bunion');
  }
});
