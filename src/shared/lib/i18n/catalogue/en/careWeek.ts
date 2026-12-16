import type { SourceEntry } from '../entry';

export const careWeek = {
  'careWeek.title': 'Days of care',
  'careWeek.days': {
    one: '{count} day of care',
    other: '{count} days of care',
  },
  'careWeek.unit': {
    one: 'day of care',
    other: 'days of care',
  },
  'careWeek.streak': {
    one: '{count} day of care',
    other: '{count} days of care in a row',
  },
  'careWeek.goal': 'Weekly goal: {goal} of 7 days',
  'careWeek.open': 'Opens your care calendar.',
  'careWeek.show': 'Show my care streak',
  'careWeek.rule': 'A first-step rating, a session or a Library exercise counts once a day. If it hurts, a rating is enough.',
  'careWeek.session': 'Session or exercise',
  'careWeek.rating': 'Rating only',
  'careWeek.spare': 'Spare day',
  'careWeek.spares': 'Spare days: {available} of 2',
  'careWeek.howSpares': 'You get one after each week. A spare day automatically keeps your streak going through a break. It doesn’t add to your weekly goal.',
  'careWeek.currentLabel': 'Current care streak',
  'careWeek.bestLabel': 'Longest care streak',
  'careWeek.best': 'Longest care streak: {days}',
  'careWeek.sessionDays': {
    one: '{count} day with a session',
    other: '{count} days with a session',
  },
  'careWeek.sessionTitle': 'Days with a session',
} as const satisfies Record<string, SourceEntry>;
