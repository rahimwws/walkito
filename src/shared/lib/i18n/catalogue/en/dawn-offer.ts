/**
 * The upgrade offer in the Dawn look (`pages/offer/ui/dawn`): the words that
 * are new to it. Prices, trial lengths and dates are the store's and arrive
 * as placeholders or from `offer.*` and `offer3.*`, which are reused.
 *
 * Every line about the week describes what the plan does today
 * (`resolveDay`): a flare day (pain 7 or more, or a jump of 3 above the
 * seven-day average) becomes three minutes of unloaded work; a strength day
 * after a day on the feet 40% over the usual becomes a recovery day; five
 * days away steps the plan back one level and restarts on a mobility day. A
 * `[bracketed]` span is the one part drawn in the accent colour.
 */

import type { SourceEntry } from '../entry';

export const DAWN_OFFER_EN = {
  'dawnOffer.title.plain': 'Every day of your plan, [adapted to you].',
  'dawnOffer.sub.trial': 'Your days adapt to how your feet feel. Nothing is charged today.',
  'dawnOffer.week.title': 'How your week adapts',
  'dawnOffer.week.flare.title': 'A sore day isn’t a lost day',
  'dawnOffer.week.flare.body': 'Log pain of 7 or more, or a sudden jump, and the session becomes three minutes of work that spares your foot.',
  'dawnOffer.week.heavy.title': 'After a long day on your feet',
  'dawnOffer.week.heavy.body': 'When yesterday ran well past your usual hours on your feet, a strength day becomes a recovery day.',
  'dawnOffer.week.return.title': 'Back after a break',
  'dawnOffer.week.return.body': 'After five days or more away, the plan steps back one level and restarts with a mobility day.',
  'dawnOffer.week.checks.title': 'Checks that show progress',
  'dawnOffer.free.title': 'Without a plan',
  'dawnOffer.free.body': 'Your first two minutes and both morning routines stay free. A personal week adds guided daily sessions and progress checks.',
  'dawnOffer.plans.title': 'Choose how to pay',
  'dawnOffer.terms.title': 'Terms and cancelling',
  'dawnOffer.cta.checking': 'Checking…',
  'dawnOffer.fallback.free': 'Continue for free',
  'dawnOffer.fallback.freeHint': 'Keep both morning routines without a subscription.',
  'dawnOffer.fallback.restoreHint': 'Already subscribed? Get your access back.',
} as const satisfies Record<string, SourceEntry>;
