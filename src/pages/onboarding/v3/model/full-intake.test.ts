import { describe, expect, test } from 'bun:test';

import { applies, stepAfter } from './flow';
import { FULL_INTAKE, homeZones, resumeFullIntake } from './full-intake';
import { PAIN_SPOTS } from './pain-block';
import { PAIN_ZONES } from '@/entities/leg-zone/model/leg-zones';
import { intakeAnswer } from './intake-screens';
import { outcomeOf } from './outcome';
import { V3_STEP_KEYS, type V3Answers } from './steps';

const complete = {
  pain: ['heel'], side: ['left'], morningPain: '3', duration: ['weeks'], safety: ['none'], tried: ['none'],
  goals: ['mornings'], role: ['walking'], day: ['sit8'], 'hands-on': ['yes'], toe: ['yes'], bunion: ['no'],
  firstMove: 'done', name: 'Sam', wake: '420', notify: 'no', planDays: ['days3'], planMinutes: ['min10'], equipment: ['none'], source: ['tiktok'],
};

const keys = (answers: V3Answers) => FULL_INTAKE.filter((step) => applies(step, answers)).map((step) => step.key);
const resume = (step: string, answers: V3Answers, panel?: string) =>
  FULL_INTAKE[resumeFullIntake({ step, answers, panel })!.index].key;

describe('full first run', () => {
  test('one screen per release key, with practice after both checks', () => {
    expect(FULL_INTAKE.map((step) => step.key)).toEqual([...V3_STEP_KEYS]);
    expect(keys(complete)).toEqual([
      'welcome', 'pain', 'side', 'morningPain', 'starting-point', 'duration', 'safety', 'tried', 'proof-research', 'goals',
      'role', 'day', 'hands-on', 'toe', 'bunion', 'first-move', 'reward', 'name', 'wake', 'notify', 'planDays',
      'equipment', 'source', 'building', 'plan-reveal',
    ]);
    expect(keys({ ...complete, notifyAsked: 'yes' })).not.toContain('notify');
  });

  test('both directions honor the same role, safety, consent and practice branches', () => {
    for (const role of ['walking', 'feet', 'running', 'both']) {
      for (const pain of ['heel', 'none']) {
        for (const flag of ['none', 'calf', 'numb', 'pop', 'diabetes', 'fall']) {
          for (const score of ['5', '6']) {
            for (const hands of ['yes', 'later']) {
              const answers = { ...complete, role: [role], pain: [pain], morningPain: score, safety: [flag], 'hands-on': [hands] };
              const path = keys(answers);
              expect(path.includes('day')).toBe(role === 'walking');
              expect(path.includes('runner')).toBe(role === 'running' || role === 'both');
              expect(path.includes('side')).toBe(pain !== 'none');
              expect(path).toContain('safety');
              const moves = hands === 'yes' && flag === 'none' && (pain === 'none' || score === '5');
              for (const key of ['toe', 'bunion', 'first-move'] as const) expect(path.includes(key)).toBe(moves);
              const walked: string[] = [];
              for (let i: number | null = 0; i !== null; i = stepAfter(FULL_INTAKE, i, true, answers)) walked.push(FULL_INTAKE[i].key);
              expect(walked).toEqual(path);
              const back: string[] = [];
              for (let i: number | null = FULL_INTAKE.length - 1; i !== null; i = stepAfter(FULL_INTAKE, i, false, answers)) back.push(FULL_INTAKE[i].key);
              expect(back.reverse()).toEqual(path);
            }
          }
        }
      }
    }
  });

  test('changing safety removes movement data, and stopping prevents another stretch', () => {
    const flagged = intakeAnswer(complete, 'safety', ['pop']);
    expect(flagged.firstMove).toBeUndefined();
    expect(flagged.toe).toBeUndefined();
    expect(flagged.bunion).toBeUndefined();
    expect(keys({ ...complete, motionStopped: 'yes' })).not.toContain('first-move');
    expect(intakeAnswer(complete, 'role', ['walking']).day).toEqual(complete.day);
    expect(intakeAnswer(complete, 'role', ['running']).day).toBeUndefined();
  });

  test('old grouped saves resume on the first missed question, new saves keep their place', () => {
    expect(resume('plan-reveal', complete)).toBe('plan-reveal');
    expect(resume('plan-reveal', complete, 'plan-reveal')).toBe('planDays');
    expect(resume('hands-on', { ...complete, goals: [] }, 'hands-on')).toBe('goals');
    expect(resume('first-move', { ...complete, safety: [] })).toBe('safety');
    expect(resume('pain', { pain: ['heel'] }, 'side')).toBe('side');
    expect(resume('starting-point', { ...complete, morningPain: '' })).toBe('morningPain');
  });

  test('the displayed preferences, name and side are the stored values', () => {
    const result = outcomeOf(complete);
    expect(result.name).toBe('Sam');
    expect(result.intake.side).toBe('left');
    expect(result.wake).toBe(420);
    expect(result.story.moved).toBe(true);
    expect(result.settings).toMatchObject({ daysPerWeek: 3, defaultMinutes: 10 });
  });

  test('the nine original pain options prefill valid Home areas', () => {
    expect(PAIN_SPOTS).toHaveLength(9);
    for (const spot of PAIN_SPOTS) expect(PAIN_ZONES).toContain(homeZones({ pain: [spot] })[0]);
    expect(homeZones({ pain: ['none'] })).toEqual([]);
    expect(homeZones({ pain: ['ankle', 'heel'] })).toEqual(['inner_ankle', 'heel']);
  });
});
