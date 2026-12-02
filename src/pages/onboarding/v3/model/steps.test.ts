import { describe, expect, test } from 'bun:test';

import { applies, stepAfter } from './flow';
import { V3_SEED, V3_STEPS, V3_STEP_KEYS, answersAfter, handsOff, safetyFlagged } from './steps';

const seen = (answers: Record<string, string | string[]>) => V3_STEPS.filter((step) => applies(step, answers)).map((step) => step.key);

describe('the v3 step table', () => {
  test('every screen of the spec is a row, once, in the spec\'s order', () => {
    expect(V3_STEPS.map((step) => step.key)).toEqual([...V3_STEP_KEYS]);
    expect(new Set(V3_STEPS.map((step) => step.key)).size).toBe(V3_STEPS.length);
  });

  test('a walker with pain sees 25 screens, day and not runner', () => {
    const keys = seen({ pain: ['heel'], role: ['walking'], ...V3_SEED });
    expect(keys).toHaveLength(25);
    expect(keys).toContain('day');
    expect(keys).not.toContain('runner');
  });

  test('a runner sees runner and not day; a job on her feet sees neither', () => {
    expect(seen({ pain: ['heel'], role: ['running'] })).toContain('runner');
    expect(seen({ pain: ['heel'], role: ['both'] })).toContain('runner');
    const feet = seen({ pain: ['heel'], role: ['feet'] });
    expect(feet).toHaveLength(24);
    expect(feet).not.toContain('day');
    expect(feet).not.toContain('runner');
  });

  test('nothing hurts: 20 screens, none of the pain questions', () => {
    const keys = seen({ pain: ['none'], role: ['walking'] });
    expect(keys).toHaveLength(20);
    for (const gone of ['side', 'morningPain', 'duration', 'safety', 'tried']) expect(keys).not.toContain(gone);
    expect(keys).toContain('starting-point');
    expect(keys).toContain('proof-research');
  });

  test('a safety flag skips the move and keeps the checks: 24 screens', () => {
    const answers = { pain: ['heel'], role: ['walking'], safety: ['calf'] };
    expect(safetyFlagged(answers)).toBe(true);
    const keys = seen(answers);
    expect(keys).toHaveLength(24);
    expect(keys).not.toContain('first-move');
    expect(keys).toContain('reward');
  });

  test('"I can\'t right now" skips toe, bunion, the move and the reward: 21 screens', () => {
    const answers = { pain: ['heel'], role: ['walking'], 'hands-on': ['later'] };
    expect(handsOff(answers)).toBe(true);
    expect(seen(answers)).toHaveLength(21);
  });

  test('the notification ask is stepped over once the system has been asked', () => {
    expect(seen({ pain: ['heel'], role: ['walking'], notifyAsked: 'yes' })).not.toContain('notify');
  });

  test('forward over the skipped screens lands on the next that applies', () => {
    const answers = { pain: ['none'], role: ['walking'] };
    const at = V3_STEPS.findIndex((step) => step.key === 'pain');
    expect(V3_STEPS[stepAfter(V3_STEPS, at, true, answers) ?? -1].key).toBe('starting-point');
  });
});

describe('what a change of answer takes with it', () => {
  test('pain going to "nothing" clears the answers of the screens that vanish', () => {
    const before = { pain: ['heel'], side: ['left'], morningPain: '7', duration: ['months'], safety: ['none'], tried: ['rest'], goals: ['walk'] };
    const after = answersAfter(before, 'pain', ['none']);
    expect(Object.keys(after).sort()).toEqual(['goals', 'pain']);
  });

  test('another pain zone keeps them', () => {
    const before = { pain: ['heel'], side: ['left'] };
    expect(answersAfter(before, 'pain', ['heel', 'arch']).side).toEqual(['left']);
  });

  test('a different role clears the day and the runner; the same role does not', () => {
    const before = { role: ['walking'], day: ['sit8'], runner: ['casual'] };
    expect(answersAfter(before, 'role', ['running'])).toEqual({ role: ['running'] });
    expect(answersAfter(before, 'role', ['walking'])).toEqual(before);
  });
});
