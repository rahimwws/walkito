import { afterEach, expect, test } from 'bun:test';

import { kv } from '@/shared/lib/storage';

import { leadGoal } from './story';
import { clearStory, saveStory, storyOf, toggleStoryGoal } from './story-store';

afterEach(clearStory);

test('goal edits preserve the onboarding story and always keep one known goal', () => {
  saveStory({ kind: 'runner', moved: true, goals: ['runs', 'legacy'] });
  toggleStoryGoal('mornings');
  expect(leadGoal(storyOf()!.goals)).toBe('mornings');
  toggleStoryGoal('runs');
  toggleStoryGoal('mornings');
  expect(storyOf()).toEqual({ kind: 'runner', moved: true, goals: ['legacy', 'mornings'] });
  clearStory();
  expect(storyOf()).toBeNull();
});

test('a legacy install gets a story only after an explicit choice', () => {
  kv.set('onboarding/story', '{');
  expect(storyOf()).toBeNull();
  toggleStoryGoal('shift');
  expect(storyOf()).toMatchObject({ moved: false, goals: ['shift'] });
});
