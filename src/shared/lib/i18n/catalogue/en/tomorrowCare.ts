import type { SourceEntry } from '../entry';

export const tomorrowCare = {
  'tomorrowCare.summary': '{date} · {minutes} min',
  'tomorrowCare.nextKind': 'Day {day} · {kind}',
  'tomorrowCare.title': 'Tomorrow, when you sit on the edge of the bed',
  'tomorrowCare.body': 'After your first steps, take 10 seconds to note how they felt.',
  'tomorrowCare.other': 'Other',
  'tomorrowCare.choose': 'Choose a time',
  'tomorrowCare.off': 'Morning reminders are off.',
  'tomorrowCare.blocked': 'Notifications are off on this device. You can still check in tomorrow.',
  'tomorrowCare.settings': 'Open device settings',
  'tomorrowCare.scheduled': 'Reminder set for tomorrow at {time}.',
  'tomorrowCare.failed': 'Couldn’t save that reminder. Try again.',
  'tomorrowCare.settingsFailed': 'Couldn’t open settings.',
} as const satisfies Record<string, SourceEntry>;
