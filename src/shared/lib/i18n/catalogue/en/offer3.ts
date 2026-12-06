/**
 * The v3 paywall (`pages/offer/ui/v3`): the words that are new to it.
 *
 * Every price, the trial's length and the dates are the store's strings and
 * come in as placeholders: nothing here is a price. What the classic paywall
 * already says in the store's and App Review's words (`offer.sheet.*`, the
 * cancel reasons, the terms, `offer.timeline.*`) is reused, not written twice.
 * A `[bracketed]` span is the one part drawn large or in violet; each language
 * puts the brackets round whichever words carry the sentence there.
 *
 * Source: spec/copy.en.json (generated from the design spec). PROVISIONAL, and
 * re-exported by the six other languages until the translator pass (see `v3.ts`).
 */

import type { SourceEntry } from '../entry';

export const OFFER3_EN = {
  'offer3.notNow': 'Not now',
  'offer3.eyebrow': 'Your plan is ready',
  'offer3.eyebrowNamed': '{name}, your plan is ready',
  'offer3.title.trial': { one: 'Try it free for [{count} day].', other: 'Try it free for [{count} days].' },
  'offer3.title.plain': 'Start your plan [today].',
  'offer3.sub.mornings': 'Made to work toward easier mornings.',
  'offer3.sub.walk': 'Made to work toward walking without a second thought.',
  'offer3.sub.shift': 'Made to work toward standing through your day.',
  'offer3.sub.runs': 'Made to work toward longer runs.',
  'offer3.sub.shoes': 'Made to work toward the shoes you like.',
  'offer3.sub.evenings': 'Made to work toward evenings on your feet.',
  'offer3.afterDay1.eyebrow': 'Day 1, done.',
  'offer3.afterDay1.eyebrowNamed': 'Day 1, done, {name}.',
  'offer3.afterDay1.title': 'Keep your plan [going].',
  'offer3.afterDay1.sub': 'Day {day} opens tomorrow at {time}.',
  'offer3.afterDay1.subLater': 'Day {day} is next in your plan.',
  'offer3.locked.eyebrow': 'Part of your full plan',
  'offer3.locked.title': 'Unlock [every day] of it.',
  'offer3.locked.sub': 'Every session, every exercise and your progress checks.',
  'offer3.rail.title': 'How the free trial works',
  'offer3.rail.titleIntro': 'What you pay, and when',
  'offer3.rail.once': 'One payment of {price}. Nothing renews.',
  'offer3.rail.renewWeek': 'Then {price} a week',
  'offer3.card.priceMonth': '[{price}] per month',
  'offer3.card.priceYear': '[{price}] per year',
  'offer3.card.priceFirstYear': '[{intro}] first year',
  'offer3.card.priceFirstMonth': '[{intro}] first month',
  'offer3.card.priceWeek': '[{price}] per week',
  'offer3.card.priceOnce': '[{price}] one time',
  'offer3.card.trialBadge': '{period} free',
  'offer3.card.save': 'Save {percent}% vs monthly',
  'offer3.card.noteMonth': 'Billed every month.',
  'offer3.card.noteFirstYear': 'Then {price} a year.',
  'offer3.card.noteFirstMonth': 'Then {price} a month.',
  'offer3.card.noteWeek': 'Billed every week.',
  'offer3.card.noteYear': 'Billed once a year.',
  'offer3.card.noteOnce': 'One payment, ever.',
  'offer3.card.a11ySelected': 'Selected',
  'offer3.cta.trial': 'Start my free trial',
  'offer3.cta.plan': 'Start my plan',
  'offer3.cta.once': 'Get lifetime access',
  'offer3.cta.busy': 'Opening…',
  'offer3.cancelHelp.title': 'How do I cancel?',
  'offer3.get.title': 'What’s in your plan',
  'offer3.get.plan': 'Your full plan, in short sessions',
  'offer3.get.morning': 'The 2-minute routine before your first step',
  'offer3.get.checks': 'A first check in your first week, then every two weeks',
  'offer3.get.flare': 'Short routines for flare-up days',
  'offer3.legal.terms': 'Terms',
  'offer3.legal.privacy': 'Privacy',
  'offer3.state.loading': 'Loading prices…',
  'offer3.state.unreachableTitle': 'Can’t reach the App Store right now.',
  'offer3.state.unreachableTitleAndroid': 'Can’t reach Google Play right now.',
  'offer3.state.unreachableBody': 'Check your connection and try again. Nothing was charged.',
  'offer3.state.noPlansTitle': 'Prices aren’t available right now.',
  'offer3.state.noPlansBody': 'Try again in a moment, or go on with Day 1 for free.',
  'offer3.state.retry': 'Try again',
  'offer3.cancelSheet.hint': 'One tap. It helps us fix what’s unclear.',

  // The rail's middle row when no reminder can reach her (notifications
  // refused): the reminder is not promised, the way out still is.
  'offer3.rail.noReminder': 'Cancel any time before the first payment',
} as const satisfies Record<string, SourceEntry>;
