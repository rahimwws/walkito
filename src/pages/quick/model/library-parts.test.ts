import { expect, test } from 'bun:test';

import { LANGUAGES, translatorFor } from '@/shared/lib/i18n';

import { libraryPartOf, PARTS, partLabel } from './library-parts';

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
