import type { SourceEntry } from '../entry';

export const restCare = {
  'restCare.paused': 'Paused',
  'restCare.stop': 'Stop here',
  'restCare.rest': 'Rest your foot. Don’t exercise through pain.',
  'restCare.safety': 'If you have sharp pain, swelling or numbness, see a doctor.',
  'restCare.history': 'Your entries and the moves you finished are saved. No need to make up the rest.',
  'restCare.finish': 'Finish and rest',
  'restCare.equipment': 'Missing equipment? We’ll look for a different move. If it hurts, stop and rest.',
} as const satisfies Record<string, SourceEntry>;
