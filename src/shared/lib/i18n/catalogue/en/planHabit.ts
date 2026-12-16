import type { SourceEntry } from '../entry';

export const planHabit = {
  'planHabit.tomorrow': 'Tomorrow, {date}',
  'planHabit.ifThen': 'When I get up at [{time}], I’ll note how my first steps feel.',
  'planHabit.preview': 'Preview',
  'planHabit.permission': 'One reminder, only with your permission. If needed, we’ll ask after a session.',
  'planHabit.once': 'Remind me tomorrow',
  'planHabit.week': 'What fits your week?',
  'planHabit.minutes': 'Minutes per session',
  'planHabit.total': 'About [{minutes} min] a week.',
  'planHabit.equipment': 'Select what you have. We’ll pick exercises to match. No need to buy anything.',
  'planHabit.settings': 'Stop if it hurts. You can change your schedule and equipment in Settings.',
  'planHabit.without': 'Continue without gear',
} as const satisfies Record<string, SourceEntry>;
