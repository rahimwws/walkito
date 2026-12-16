import type { SourceEntry } from '../entry';

export const paymentCare = {
  'paymentCare.firstYear': 'Save on your first year',
  'paymentCare.regularYear': 'Usually {price} a year',
  'paymentCare.paidToday': 'Due today for the first year',
  'paymentCare.firstYearTerms': 'Pay {intro} today, with no free trial. Renews at {price} a year until you cancel in Settings.',
  'paymentCare.otherPlans': 'Other plans',
  'paymentCare.page': 'Payment options, page 2 of 2',
  'paymentCare.today': 'Today, {date}',
  'paymentCare.reminderPlan': 'Optional payment reminder',
  'paymentCare.remind': 'Remind me before I pay',
  'paymentCare.on': 'Planned for {date} if you start today.',
  'paymentCare.off': 'No reminder requested.',
  'paymentCare.blocked': 'Notifications are off. No reminder can reach you yet.',
  'paymentCare.allow': 'Allow notifications',
  'paymentCare.cancelTrial': 'Renews automatically. To avoid a charge, cancel at least 24 hours before the trial ends.',
  'paymentCare.unavailable': 'Currently unavailable',
  'paymentCare.subscribe': 'Subscribe for {price}',
  'paymentCare.restore': 'Restore',
} as const satisfies Record<string, SourceEntry>;
