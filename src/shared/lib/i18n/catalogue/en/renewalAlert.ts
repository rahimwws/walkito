import type { SourceEntry } from '../entry';

export const renewalAlert = {
  'renewalAlert.title': 'Your free trial ends on {date}',
  'renewalAlert.body': 'Review your week and manage your subscription in Walkito.',
} as const satisfies Record<string, SourceEntry>;
