import { describe, expect, test } from 'bun:test';

import { applies, stepAfter } from './flow';
import { V3_SEED, V3_STEPS, V3_STEP_KEYS, answersAfter, safetyFlagged, sessionSettled } from './steps';

const seen = (answers: Record<string, string | string[]>) => V3_STEPS.filter((step) => applies(step, answers)).map((step) => step.key);

describe('the v3 step table', () => {
  test('every screen is a row, once, in the table\'s order', () => {
    expect(V3_STEPS.map((step) => step.key)).toEqual([...V3_STEP_KEYS]);
    expect(new Set(V3_STEPS.map((step) => step.key)).size).toBe(V3_STEPS.length);
  });

  test('the goal and the safety question come first, the free session before any body question', () => {
    const keys = V3_STEPS.map((step) => step.key);
    expect(keys.slice(0, 3)).toEqual(['goals', 'safety', 'first-session']);
    expect(keys.indexOf('first-session')).toBeLessThan(keys.indexOf('pain'));
  });

  test('nothing before the free session asks for a name, a price or a permission', () => {
    const before = V3_STEPS.slice(0, V3_STEPS.findIndex((step) => step.key === 'first-session')).map((step) => step.key);
    expect(before).toEqual(['goals', 'safety']);
  });

  test('somebody in pain sees all seven; nothing hurting drops the morning number', () => {
    expect(seen({ pain: ['heel'], role: ['walking'], ...V3_SEED })).toHaveLength(7);
    const keys = seen({ pain: ['none'], role: ['walking'] });
    expect(keys).toHaveLength(6);
    expect(keys).not.toContain('morningPain');
  });

  test('a session on record, done or passed, is not offered again', () => {
    expect(sessionSettled({ 'first-session': 'done' })).toBe(true);
    expect(sessionSettled({ 'first-session': 'passed' })).toBe(true);
    expect(sessionSettled({})).toBe(false);
    expect(seen({ 'first-session': 'done' })).not.toContain('first-session');
  });

  test('a safety flag does not remove any screen', () => {
    const answers = { pain: ['heel'], safety: ['calf'] };
    expect(safetyFlagged(answers)).toBe(true);
    expect(seen(answers)).toContain('first-session');
  });

  test('forward over the skipped screens lands on the next that applies', () => {
    const answers = { pain: ['none'], role: ['walking'] };
    const at = V3_STEPS.findIndex((step) => step.key === 'pain');
    expect(V3_STEPS[stepAfter(V3_STEPS, at, true, answers) ?? -1].key).toBe('role');
  });
});

describe('what a change of answer takes with it', () => {
  test('pain going to "nothing" clears the morning number', () => {
    const before = { pain: ['heel'], morningPain: '7', goals: ['walk'] };
    const after = answersAfter(before, 'pain', ['none']);
    expect(Object.keys(after).sort()).toEqual(['goals', 'pain']);
  });

  test('another pain zone keeps it', () => {
    const before = { pain: ['heel'], morningPain: '7' };
    expect(answersAfter(before, 'pain', ['heel', 'arch']).morningPain).toBe('7');
  });
});
