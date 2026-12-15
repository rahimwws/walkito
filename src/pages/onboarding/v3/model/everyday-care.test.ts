import { describe, expect, test } from 'bun:test';

import { activityBranch, activityPatch, footCheckPatch } from './everyday-care';
import { outcomeOf } from './outcome';
import { V3_QUESTIONS } from './questions';
import { answersAfter, V3_SEED } from './steps';

describe('the activity screen', () => {
  test('a role requires only its own follow-up, with the original values', () => {
    expect(activityPatch({})).toBeNull();
    expect(activityPatch({ role: ['other'] })).toBeNull();
    expect(activityPatch({ role: ['feet'] })).toEqual({ role: ['feet'] });
    expect(activityPatch({ role: ['walking'], runner: ['regular'] })).toBeNull();
    expect(activityPatch({ role: ['walking'], day: ['unknown'] })).toBeNull();
    for (const option of V3_QUESTIONS.day.options) {
      const answers = { role: ['walking'], day: [option.value] };
      expect(activityBranch(answers)).toBe('day');
      expect(activityPatch(answers)).toEqual(answers);
      expect(outcomeOf(answers).story.kind).toBe(option.value === 'feet' ? 'feet' : 'desk');
    }
    for (const role of ['running', 'both']) {
      expect(activityPatch({ role: [role], day: ['feet'] })).toBeNull();
      for (const option of V3_QUESTIONS.runner.options) {
        const answers = { role: [role], runner: [option.value] };
        expect(activityBranch(answers)).toBe('runner');
        expect(activityPatch(answers)).toEqual(answers);
        const result = outcomeOf(answers);
        expect(result.story.kind).toBe('runner');
        expect(result.plan.progressionOffset).toBe(option.value === 'new' ? -1 : 0);
      }
    }
  });

  test('back and the same role retain the answer, a changed role never reuses the previous branch', () => {
    const first = { role: ['walking'], day: ['sit8'] };
    expect(activityPatch(answersAfter(first, 'role', ['walking']))).toEqual(first);
    const changed = answersAfter(first, 'role', ['both']);
    expect(changed.day).toBeUndefined();
    expect(activityPatch(changed)).toBeNull();
    const runner = answersAfter(changed, 'runner', ['regular']);
    expect(activityPatch(answersAfter(runner, 'role', ['both']))).toEqual(runner);
    expect(activityPatch(answersAfter(runner, 'role', ['running']))).toBeNull();
    expect(activityPatch(answersAfter(runner, 'role', ['feet']))).toEqual({ role: ['feet'] });
  });
});

describe('the optional foot checks', () => {
  test('Continue needs both choices; Skip never makes up a result or clears a completed check', () => {
    expect(footCheckPatch(V3_SEED)).toBeNull();
    expect(footCheckPatch({}, true)).toEqual({ toe: [], bunion: [] });
    expect(footCheckPatch({ toe: ['little'] })).toBeNull();
    expect(footCheckPatch({ toe: ['little'] }, true)).toEqual({ toe: ['little'], bunion: [] });
    expect(footCheckPatch({ bunion: ['unsure'] }, true)).toEqual({ toe: [], bunion: ['unsure'] });
    expect(footCheckPatch({ toe: ['unsure'], bunion: ['yes'] })).toBeNull();
    expect(outcomeOf(footCheckPatch({}, true)!).settings.toeWork).toBeUndefined();
  });

  test('all original answer combinations survive, including Not sure and a repeated choice', () => {
    for (const { value: toe } of V3_QUESTIONS.toe.options) {
      for (const { value: bunion } of V3_QUESTIONS.bunion.options) {
        const answers = { toe: [toe], bunion: [bunion] };
        const patch = footCheckPatch(answersAfter(answers, 'toe', [toe]));
        expect(patch).toEqual(answers);
        const includesToeWork = toe === 'little' || toe === 'no' || bunion === 'little' || bunion === 'yes';
        expect(outcomeOf(patch!).settings.toeWork === true).toBe(includesToeWork);
      }
    }
  });
});
