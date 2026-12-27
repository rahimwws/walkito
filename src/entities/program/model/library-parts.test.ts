import { expect, test } from 'bun:test';

import { LANGUAGES, translatorFor } from '@/shared/lib/i18n';

import { EXERCISE_LIST, exerciseById } from './exercises';
import { playableMove } from './library-dose';
import { inLibrary, libraryPartOf, PARTS, partLabel } from './library-parts';

test('retired exercises still resolve in history, but cannot be selected or sent by a reminder', () => {
  expect(EXERCISE_LIST.filter(move => inLibrary(move.id))).toHaveLength(32);
  for (const id of ['breathing_reset', 'towel_scrunch', 'heel_toe_walk', 'eyes_closed_stand', 'barefoot_home']) {
    expect(inLibrary(id)).toBe(false);
    expect(playableMove(id)).toBeNull();
    expect(exerciseById(id).title.length).toBeGreaterThan(0);
  }
  for (const id of ['heel_raise_step', 'big_toe_press', 'march_heel_raise', 'split_squat', 'side_hop_hold', 'star_reach', 'split_step']) {
    expect(inLibrary(id)).toBe(true);
    expect(playableMove(id)?.id).toBe(id);
  }
});

test('library filters describe the working area rather than a plan goal or a name fragment', () => {
  expect(libraryPartOf('hip_abduction')).toBe('hip');
  expect(libraryPartOf('tibialis_raise')).toBe('shin');
  expect(libraryPartOf('towel_scrunch')).toBe('toes');
  expect(libraryPartOf('heel_toe_walk')).toBe('arch');
  expect(libraryPartOf('step_down')).toBe('knee');
  expect(libraryPartOf('breathing_reset')).toBeNull();
  expect(libraryPartOf('barefoot_home')).toBeNull();
  expect(libraryPartOf('unknown')).toBeNull();
});

test('every filter has a localized label', () => {
  for (const language of LANGUAGES) {
    const t = translatorFor(language);
    for (const part of PARTS) expect(partLabel(t, part).length).toBeGreaterThan(0);
  }
});
