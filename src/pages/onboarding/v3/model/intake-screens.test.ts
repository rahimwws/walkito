import { describe, expect, test } from 'bun:test';

import { applies, progressOf, stepAfter } from './flow';
import {
  INTAKE_SCREENS,
  INTAKE_SEED,
  intakeAnswer,
  resumeAnswers,
  resumeScreen,
  screenAnswered,
  screenIndex,
  screenQuestions,
} from './intake-screens';
import { outcomeOf } from './outcome';
import { V3_STEP_KEYS, type V3Answers } from './steps';

const walker: V3Answers = {
  ...INTAKE_SEED,
  pain: ['heel'], side: ['right'], morningPain: '3', safety: ['none'], role: ['walking'], day: ['desk'],
};
const shown = (answers: V3Answers) => INTAKE_SCREENS.filter((step) => applies(step, answers)).map((step) => step.key);
const ids = (answers: V3Answers) =>
  shown(answers).flatMap((key) => screenQuestions(screenIndex(key), answers).map((step) => step.key));

describe('grouped intake', () => {
  test('17 screens, safety before movement 8 and every applicable original funnel key', () => {
    const path = shown(walker);
    expect(path).toHaveLength(17);
    expect(path[7]).toBe('first-move');
    expect(path.indexOf('safety')).toBeLessThan(path.indexOf('hands-on'));
    expect(path.at(-1)).toBe('plan-reveal');
    expect(ids(walker).sort()).toEqual(V3_STEP_KEYS.filter((key) => key !== 'runner').sort());
    expect(ids({ ...walker, role: ['both'] }).sort()).toEqual(V3_STEP_KEYS.filter((key) => key !== 'day').sort());
    expect(ids({ ...walker, notifyAsked: 'yes' })).toContain('notify');
    expect(ids({ ...walker, role: ['feet'] })).not.toContain('runner');
    expect(ids({ ...walker, role: ['feet'] })).not.toContain('day');
    expect(progressOf(INTAKE_SCREENS, screenIndex('plan-reveal'), walker)).toMatchObject({ of: 17, at: 17, value: 1 });
  });

  test('a skipped answer is not a real 5 or a real zero', () => {
    expect(outcomeOf({ ...INTAKE_SEED, pain: ['heel'] }).morning).toBeNull();
    expect(outcomeOf({ ...walker, morningPain: '' }).morning).toBeNull();
    for (const score of [0, 5, 10]) {
      expect(outcomeOf({ ...walker, morningPain: String(score) }).morning?.score).toBe(score);
    }
  });

  test('the legacy untouched 5 is unset, but confirming 5 and going Back keeps it', () => {
    expect(resumeAnswers('side', { morningPain: '5' }).morningPain).toBeUndefined();
    expect(resumeAnswers('morningPain', { morningPain: '5' }).morningPain).toBeUndefined();
    expect(resumeAnswers('starting-point', { morningPain: '5' }).morningPain).toBe('5');
    expect(resumeAnswers('morningPain', intakeAnswer(walker, 'morningPain', '5')).morningPain).toBe('5');
  });

  test('walkers have a side and duration; no-pain skips both but never skips safety', () => {
    expect(screenAnswered(screenIndex('pain'), { pain: ['heel'] })).toBe(false);
    expect(screenAnswered(screenIndex('pain'), walker)).toBe(true);
    expect(screenAnswered(screenIndex('duration'), walker)).toBe(false);
    const fine = intakeAnswer(walker, 'pain', ['none']);
    expect(screenAnswered(screenIndex('pain'), fine)).toBe(true);
    expect(screenAnswered(screenIndex('duration'), fine)).toBe(true);
    for (const key of ['side', 'duration', 'tried', 'morningPain']) expect(ids(fine)).not.toContain(key);
    expect(ids(fine)).toContain('safety');
    expect(ids(fine)).toContain('proof-research');
  });

  test('severe ratings and safety flags never lead to the stretch or physical checks', () => {
    for (const answers of [{ ...walker, morningPain: '6' }, { ...walker, safety: ['calf'] }]) {
      for (const key of ['hands-on', 'first-move', 'reward', 'toe', 'bunion']) expect(ids(answers)).not.toContain(key);
    }
    expect(ids({ ...walker, morningPain: '5' })).toContain('first-move');
    expect(ids({ ...walker, 'hands-on': ['later'] })).not.toContain('toe');
    expect(ids({ ...walker, motionStopped: 'yes' })).not.toContain('first-move');
    expect(ids({ ...walker, motionStopped: 'yes' })).not.toContain('bunion');
    const corrected = intakeAnswer({ ...walker, firstMove: 'done', toe: ['yes'], bunion: ['no'] }, 'safety', ['numb']);
    expect(corrected.firstMove).toBeUndefined();
    expect(corrected.toe).toBeUndefined();
    expect(corrected.bunion).toBeUndefined();
  });

  test('grouped branch answers are retained on reselect and replaced on a real role change', () => {
    const role = screenIndex('role');
    expect(screenAnswered(role, intakeAnswer(walker, 'role', ['walking']))).toBe(true);
    const run = intakeAnswer(walker, 'role', ['running']);
    expect(run.day).toBeUndefined();
    expect(screenAnswered(role, run)).toBe(false);
    expect(screenAnswered(role, intakeAnswer(run, 'runner', ['new']))).toBe(true);
    expect(screenAnswered(screenIndex('toe'), { ...walker, toe: [], bunion: [] })).toBe(true);
    expect(screenAnswered(screenIndex('source'), walker)).toBe(true);
  });

  test('old saved keys resolve to their actual screen, including a previously missed safety step', () => {
    for (const [key, screen] of [['side', 'pain'], ['duration', 'starting-point'], ['notify', 'wake'], ['bunion', 'toe'], ['equipment', 'planDays'], ['building', 'plan-reveal']]) {
      expect(resumeScreen(key, walker)).toBe(screenIndex(screen));
    }
    expect(resumeScreen('hands-on', { pain: ['none'] })).toBe(screenIndex('safety'));
    expect(stepAfter(INTAKE_SCREENS, screenIndex('plan-reveal'), false, walker)).toBe(screenIndex('source'));
    expect(stepAfter(INTAKE_SCREENS, screenIndex('source'), true, walker)).toBe(screenIndex('plan-reveal'));
    expect(resumeScreen('retired', walker)).toBeNull();
  });
});
