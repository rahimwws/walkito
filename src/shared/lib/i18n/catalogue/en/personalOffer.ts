import type { SourceEntry } from '../entry';

export const personalOffer = {
  'personalOffer.goal': 'Your goal: [{goal}]',
  'personalOffer.title': 'A weekly plan [at your pace]',
  'personalOffer.target': 'Weekly target: {days} × {minutes} min',
  'personalOffer.first': 'First morning: {score}/10',
  'personalOffer.sessions': 'Guided sessions after Day 1 that adapt to your check-ins.',
  'personalOffer.checks': 'Foot Checks to compare your results over time.',
  'personalOffer.without': 'Without a subscription',
  'personalOffer.freeStart': 'Day 1 ({duration}), morning routines and check-ins are free.',
  'personalOffer.freeMornings': 'Morning routines and check-ins stay free.',
  'personalOffer.freeRest': 'You can rest and still check in each morning for free.',
  'personalOffer.reviewBy': '{name} · App Store',
  'personalOffer.page': 'Page {page} of 2',
  'personalOffer.week': 'See how the free week works',
  'personalOffer.prices': 'See plans and prices',
} as const satisfies Record<string, SourceEntry>;
