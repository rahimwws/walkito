import type { SourceEntry } from '../entry';

export const personalOffer = {
  'personalOffer.goal': 'Your goal: [{goal}]',
  'personalOffer.title': 'Short sessions [for your feet]',
  'personalOffer.target': 'Weekly target: {days} × {minutes} min',
  'personalOffer.forName': 'For you, {name}',
  'personalOffer.when': 'A few minutes, whenever you need them.',
  'personalOffer.first': 'First morning: {score}/10',
  'personalOffer.sessions': 'Access to all guided sessions.',
  'personalOffer.checks': 'Exercises for work, before a run and after.',
  'personalOffer.without': 'Without a subscription',
  'personalOffer.freeStart': 'Choose your first session for free.',
  'personalOffer.freeMornings': 'You can still see your progress.',
  'personalOffer.freeRest': 'You can check your progress without exercising.',
  'personalOffer.reviewBy': '{name} · App Store',
  'personalOffer.page': 'Page {page} of 2',
  'personalOffer.week': 'See how the free week works',
  'personalOffer.prices': 'See plans and prices',
} as const satisfies Record<string, SourceEntry>;
