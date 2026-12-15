import type { SourceEntry } from '../entry';

export const gentleCare = {
  'gentleCare.title': 'A gentle day',
  'gentleCare.counts': 'Your morning check-in already counts as a day of care. Today’s exercises are on pause.',
  'gentleCare.safety': '6 and above — stop; sharp pain, swelling or numbness — see a doctor.',
  'gentleCare.rest': 'Rest today',
  'gentleCare.resting': 'Rest day saved',
  'gentleCare.reference': 'For reference only',
} as const satisfies Record<string, SourceEntry>;
