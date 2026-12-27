import { describe, expect, test } from 'bun:test';

import { VOICE, VOICE_TOTAL_BYTES, voiceEntry } from './voice-manifest';

describe('spoken exercise instructions', () => {
  test('incompatible takes cannot be streamed, replayed from cache or prefetched', () => {
    const mismatched = [
      'balance_pillow', 'band_inversion', 'big_toe_lift', 'calf_stretch_bent', 'eyes_closed_stand',
      'fascia_stretch', 'heel_drop_straight', 'heel_raise_towel',
      'hip_abduction', 'knee_to_wall', 'pogo_hops', 'sole_massage', 'toe_spread',
    ];
    const files = Object.values(VOICE).flatMap((byId) => Object.values(byId).map((entry) => entry.file));
    for (const language of Object.keys(VOICE)) {
      for (const id of mismatched) expect(files).not.toContain(`voice/${language}-${id}.m4a`);
    }
  });

  test('new moves do not borrow another exercise’s instructions', () => {
    const moves = [
      'heel_raise_step', 'big_toe_press', 'march_heel_raise', 'split_squat',
      'side_hop_hold', 'star_reach', 'split_step',
    ];
    for (const language of Object.keys(VOICE)) {
      for (const id of moves) expect(voiceEntry(language, id)).toBeNull();
    }
  });

  test('matching instructions are still available only in recorded languages', () => {
    expect(voiceEntry('en', 'heel_raise_double')?.file).toBe('voice/en-heel_raise_double.m4a');
    expect(voiceEntry('es', 'heel_raise_double')?.file).toBe('voice/es-heel_raise_double.m4a');
    expect(voiceEntry('de', 'single_leg_hold')?.file).toBe('voice/de-single_leg_hold.m4a');
    expect(voiceEntry('ru', 'heel_raise_double')).toBeNull();
    const entries = Object.values(VOICE).flatMap((byId) => Object.values(byId));
    expect(entries.reduce((bytes, entry) => bytes + entry.bytes, 0)).toBe(VOICE_TOTAL_BYTES);
  });
});
