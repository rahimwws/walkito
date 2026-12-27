/**
 * Spoken exercise instructions enabled for playback, by language and catalogue id.
 *
 * Recordings live under `voice/` in the public bucket `exercise-clips` and
 * are fetched once into the app's documents, ahead of any session.
 * Update this table, upload with `scripts/upload-voice.mjs`, then publish.
 *
 * Some files in assets-src/voice describe a different movement from the guide.
 * Only list matching recordings. Use a fresh filename for replacements: the
 * device cache checks the filename and byte count, not the upload hash.
 * `ms` keeps the tempo quiet while the instruction speaks.
 */
/** The Supabase Storage bucket the recordings are in, public-read. Named for the
 * exercise videos that used to share it; the recordings stay where they are. */
export const VOICE_BUCKET = 'exercise-clips';

export type VoiceEntry = { file: string; bytes: number; hash: string; ms: number };

export const VOICE: Readonly<Record<string, Readonly<Record<string, VoiceEntry>>>> = {
  en: {
    calf_stretch_straight: { file: 'voice/en-calf_stretch_straight.m4a', bytes: 62330, hash: '44cee40e4e4fc5fe', ms: 9800 },
    foot_roll: { file: 'voice/en-foot_roll.m4a', bytes: 56508, hash: '8796a862b212f648', ms: 8800 },
    heel_raise_bent_knee: { file: 'voice/en-heel_raise_bent_knee.m4a', bytes: 60783, hash: '5af5e59f5e3ef385', ms: 9800 },
    heel_raise_double: { file: 'voice/en-heel_raise_double.m4a', bytes: 56211, hash: '4df795d67c4b0c05', ms: 8800 },
    heel_raise_hold: { file: 'voice/en-heel_raise_hold.m4a', bytes: 48850, hash: 'b5170177e3882d8f', ms: 7800 },
    heel_raise_plain: { file: 'voice/en-heel_raise_plain.m4a', bytes: 59081, hash: '9c10174228c15afd', ms: 9100 },
    heel_raise_seated: { file: 'voice/en-heel_raise_seated.m4a', bytes: 63948, hash: 'd99a22b8b90ff14c', ms: 10200 },
    short_foot_double: { file: 'voice/en-short_foot_double.m4a', bytes: 75710, hash: 'ebea7c9ffb742936', ms: 11800 },
    short_foot_seated: { file: 'voice/en-short_foot_seated.m4a', bytes: 70758, hash: 'c7c1b7c36ad913f3', ms: 11200 },
    short_foot_single: { file: 'voice/en-short_foot_single.m4a', bytes: 72123, hash: '0410bcc4a1b9f7a5', ms: 11400 },
    single_leg_hold: { file: 'voice/en-single_leg_hold.m4a', bytes: 52104, hash: 'ae795dc73723c7f6', ms: 8100 },
    step_down: { file: 'voice/en-step_down.m4a', bytes: 61955, hash: 'd97d146d08662fb3', ms: 9500 },
    tibialis_raise: { file: 'voice/en-tibialis_raise.m4a', bytes: 63322, hash: '0c20e415287eb15c', ms: 10000 },
  },
  es: {
    calf_stretch_straight: { file: 'voice/es-calf_stretch_straight.m4a', bytes: 72289, hash: '329c0505affbb788', ms: 11000 },
    foot_roll: { file: 'voice/es-foot_roll.m4a', bytes: 65442, hash: '459f0979665497cd', ms: 9800 },
    heel_raise_bent_knee: { file: 'voice/es-heel_raise_bent_knee.m4a', bytes: 72878, hash: 'e722b80ca86dec11', ms: 11500 },
    heel_raise_double: { file: 'voice/es-heel_raise_double.m4a', bytes: 63434, hash: 'd1de747ee37f5d93', ms: 10100 },
    heel_raise_hold: { file: 'voice/es-heel_raise_hold.m4a', bytes: 58339, hash: '96943ba0ad6c0841', ms: 9000 },
    heel_raise_plain: { file: 'voice/es-heel_raise_plain.m4a', bytes: 73135, hash: '25b3a5e6880fc925', ms: 11400 },
    heel_raise_seated: { file: 'voice/es-heel_raise_seated.m4a', bytes: 77322, hash: '529bb5b50d13523c', ms: 12000 },
    short_foot_double: { file: 'voice/es-short_foot_double.m4a', bytes: 85870, hash: '7b3cfb2a08bc2485', ms: 13800 },
    short_foot_seated: { file: 'voice/es-short_foot_seated.m4a', bytes: 80143, hash: '00ac4ef0401e7976', ms: 12600 },
    short_foot_single: { file: 'voice/es-short_foot_single.m4a', bytes: 82608, hash: 'e08b4f4fcf74b1c9', ms: 12800 },
    single_leg_hold: { file: 'voice/es-single_leg_hold.m4a', bytes: 61742, hash: 'a239a695fa624c35', ms: 9700 },
    step_down: { file: 'voice/es-step_down.m4a', bytes: 61916, hash: 'c1612f23ad672eeb', ms: 9800 },
    tibialis_raise: { file: 'voice/es-tibialis_raise.m4a', bytes: 72510, hash: '82fb2053ab41a25d', ms: 11300 },
  },
  de: {
    calf_stretch_straight: { file: 'voice/de-calf_stretch_straight.m4a', bytes: 77087, hash: '03e4753afe63b72f', ms: 11700 },
    foot_roll: { file: 'voice/de-foot_roll.m4a', bytes: 69351, hash: '1ed8de4173daba3b', ms: 10900 },
    short_foot_double: { file: 'voice/de-short_foot_double.m4a', bytes: 87545, hash: '303d229d8d31ea41', ms: 13500 },
    short_foot_seated: { file: 'voice/de-short_foot_seated.m4a', bytes: 91841, hash: '62711134efd317dd', ms: 14200 },
    short_foot_single: { file: 'voice/de-short_foot_single.m4a', bytes: 75697, hash: '779e30258249d3c3', ms: 11800 },
    single_leg_hold: { file: 'voice/de-single_leg_hold.m4a', bytes: 64283, hash: 'bf496d76df1e7b5e', ms: 9900 },
  },
};

export const VOICE_TOTAL_BYTES = 2197115;

/** `language` is an app language code (`en`, `es`, …). */
export function voiceEntry(language: string, exerciseId: string): VoiceEntry | null {
  return VOICE[language]?.[exerciseId] ?? null;
}
