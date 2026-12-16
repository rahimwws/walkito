/**
 * Notifications — every line the app is allowed to put on a lock screen.
 *
 * Two constraints run through this file and neither is stylistic; both are
 * restated here because a translator reads this file and not `copy.ts`.
 *
 * **Nothing cheerful after pain.** A user who logged an eight yesterday and is
 * greeted with encouragement has been told, politely, that the app does not
 * believe them about their own body. The `flare.*` lines carry no exclamation
 * mark, no praise and no emoji in any language.
 *
 * **No streak number outside `streak.*`.** The permission screen promised "no
 * streaks to guilt you back", so the count may appear in exactly two entries and
 * both state what one tap *keeps*, never what is about to be lost.
 *
 * **Rotation.** Keys ending in a name rather than a number still belong to a
 * set — `session*`, `flare*`, `load*` and so on — and `copy.ts` picks one per
 * day by hashing the date. The choice is `hash % set.length` against the array
 * in `copy.ts`, so nothing here depends on how many variants a set has.
 *
 * **Counts are plural entries, not interpolated numbers.** `{count}` selects the
 * form; a second placeholder renders the same number when it needs formatting —
 * `load.steps` passes `{steps}` grouped for the locale *and* `count` raw, which
 * is what lets Russian say "14 201 шаг" and "14 205 шагов".
 *
 * `{block}` interpolates a block name from `@/entities/program`, which is not
 * translated anywhere yet; it arrives in English in all three catalogues.
 */

import type { SourceEntry } from '../entry';

export const NOTIFICATIONS_EN = {
  // ── What kind of day it is ───────────────────────────────────────────────
  // Dropped into `notifications.sessionDay` as a whole noun phrase rather than
  // a bare adjective, because "{kind} work" only parses in English — Russian
  // needs the noun to carry the case and Spanish needs "de" in front of it.
  /** Android's name for the app's notification channel, shown in system settings. */
  'notifications.channelName': 'Reminders',
  'notifications.kindStrength': 'Strength work',
  'notifications.kindMobility': 'Mobility work',
  'notifications.kindBalance': 'Balance work',
  'notifications.kindRecovery': 'Recovery work',
  /** The fallback when the day resolved without a kind. */
  'notifications.kindFoot': 'Foot work',

  // ── The morning nudge ────────────────────────────────────────────────────
  /** The morning reminder, in the words of the intention signed in onboarding. */
  'notifications.morningIntention': 'When you wake up, before you stand, do your foot stretch.',
  'notifications.sessionStrength': {
    one: 'Foot strength today. {count} minute.',
    other: 'Foot strength today. {count} minutes.',
  },
  'notifications.sessionDay': {
    one: 'Day {day}. {kind}. {count} minute.',
    other: 'Day {day}. {kind}. {count} minutes.',
  },
  'notifications.sessionShort': {
    one: 'Short session today - {count} minute, sitting down.',
    other: 'Short session today - {count} minutes, sitting down.',
  },
  /** Their sport, named as the way back — never as a promise of getting there. */
  'notifications.sessionBackTo': {
    one: '{count} minute today. One more step back {backTo}.',
    other: '{count} minutes today. One more step back {backTo}.',
  },
  'notifications.sessionCalves': {
    one: '{count} minute. Your calves are the appointment.',
    other: '{count} minutes. Your calves are the appointment.',
  },
  'notifications.sessionMobility': 'Mobility today. Nothing heavy.',

  // ── Maintenance ──────────────────────────────────────────────────────────
  // What the morning nudge becomes once the program is over and the job is
  // holding the ground rather than taking more of it.
  'notifications.maintenanceDay': {
    one: 'Maintenance day. {count} minute.',
    other: 'Maintenance day. {count} minutes.',
  },
  'notifications.maintenanceCheckpoint': 'Monthly checkpoint. Let’s make sure nothing slipped.',
  'notifications.maintenanceFourWeeks': 'Four weeks even. That’s the whole point.',

  // ── The morning after a bad day ──────────────────────────────────────────
  // Never cheerful, no emoji, no encouragement. Just the smaller ask.
  'notifications.flareCheckIn': 'Rough one yesterday. Check in when you’re up - if it’s still bad, today stays short and seated.',

  // ── A big day on their feet ──────────────────────────────────────────────
  // `loadSteps` is first in the set on purpose: it is the only one that names a
  // figure, so it is the one `copy.ts` drops when HealthKit gave us nothing.
  'notifications.loadSteps': {
    one: '{steps} step yesterday - {percent}% over your usual. Today is recovery.',
    other: '{steps} steps yesterday - {percent}% over your usual. Today is recovery.',
  },
  'notifications.loadBigDay': 'That was a big day on your feet. The plan adjusted.',
  'notifications.loadBackOff': 'Long one yesterday. Today the plan backs off.',

  // ── The step check-in ────────────────────────────────────────────────────
  // Sent the moment a day crosses the step mark, at most once a day. A
  // question about the foot, never a congratulation: time on foot is the load
  // this condition is sensitive to, and praising it would be the app cheering
  // the thing that makes tomorrow morning hurt.
  'notifications.stepsCheck': {
    one: '{steps} step today - a long day on your feet. How’s the heel?',
    other: '{steps} steps today - a long day on your feet. How’s the heel?',
  },

  // ── Something changed in how they walk ───────────────────────────────────
  // Change against the person's own baseline, and nothing more. Forbidden here
  // in every language: "you're limping", "you're compensating", any claim about
  // injury risk, any population norm. Walking asymmetry does not predict injury,
  // so the only defensible sentence is that something changed relative to how
  // this person usually walks.
  'notifications.gaitUneven': {
    one: 'Your steps have been uneven for {count} day now.',
    other: 'Your steps have been uneven for {count} days now.',
  },
  'notifications.gaitChanged': 'Something changed in how you walk this week.',

  // ── Retest ───────────────────────────────────────────────────────────────
  'notifications.retestTwoWeeks': 'Two weeks. Time to see what moved. 3 tests, 4 minutes.',
  'notifications.retestCheckpoint': 'Checkpoint today. No training - just three measurements.',
  'notifications.retestDay': 'Day {day}. Let’s find out if it’s working.',
  /** The tail six hours later, and the only second message of a day the app
   * ever sends. Dropped the moment the tests are opened. */
  'notifications.retestFollowUp': 'The tests are still open. Four minutes.',

  // ── A new block opens ────────────────────────────────────────────────────
  'notifications.blockNew': 'A new week starts today. Focus: {block}.',
  'notifications.blockLoadUp': 'This week works on {block}.',
  'notifications.blockOpens': 'New week, same foot. This week’s focus: {block}.',

  // ── The plan changed, and why ────────────────────────────────────────────
  // One line per reason, because the whole value of this row is that it explains
  // a specific change rather than announcing that something changed.
  'notifications.planFlare': 'Pain went up this week, so today steps back one level.',
  'notifications.planSpike': 'Yesterday was a big one. Today picks up lighter.',
  'notifications.planHeavyDay': 'Long day on your feet yesterday. Today swaps to recovery.',
  'notifications.planReturn': 'Five days off. Today picks up one step easier.',
  'notifications.planBackUp': 'You’re not sore anymore - today the load goes back up.',

  // ── Evening check-in ─────────────────────────────────────────────────────
  'notifications.checkinHow': 'How was the foot today?',
  'notifications.checkinOneTap': 'One tap before bed - how did it feel?',
  'notifications.checkinLog': 'Log today and the plan knows what to do tomorrow.',

  // ── Streak ───────────────────────────────────────────────────────────────
  // The only place a streak number may appear. Both lines are a statement of
  // what one tap keeps, never of what is about to be lost.
  'notifications.streakKeep': {
    one: 'One tap keeps {count} day going.',
    other: 'One tap keeps {count} days going.',
  },
  'notifications.streakTap': { one: '{count} day. One tap.', other: '{count} days. One tap.' },

  // ── Win-back ─────────────────────────────────────────────────────────────
  // Three, then silence for good. Keyed by how long they have been away.
  'notifications.winbackDay3': 'Day {day} is still there when you want it.',
  'notifications.winbackDay10': 'The plan runs on dates, not attendance. Day {day} is today.',
  'notifications.winbackDay30': 'Still here if the foot starts talking again.',

  // ── Leaving the offer ────────────────────────────────────────────────────
  // One message as the app goes to the background, only for people who
  // switched offers on. Says what is on offer and asks for nothing more — it
  // names the annual subscription, because "{percent}% off" alone does not say
  // off what, and the annual is the one the offer price applies to.
  'notifications.offerWaitNamed': '{name}, before you go - {percent}% off your first year',
  'notifications.offerWait': 'Before you go - {percent}% off your first year',
  'notifications.offerWaitBody': 'The annual subscription is waiting at a lower price. Tap to see it.',
  // The morning after the first session, for somebody who left the paywall.
  'notifications.nextDay': 'Day {day} is ready',
  'notifications.nextDayNamed': '{name}, Day {day} is ready',
  'notifications.nextDayBody': 'Day 1 is done. The next one takes a few minutes.',
  // The Day 1 reminder: two at most, for somebody who met the paywall and left
  // without buying or doing the two free minutes. The tap opens Day 1, never a
  // price, so nothing here names a plan, a price or a deadline, and nothing
  // promises a result. The first goes out the morning after, the second two
  // days on. True as written: the plan is built, and Day 1 is two minutes on
  // a chair.
  'notifications.dayOneReady': 'How are your feet today?',
  'notifications.dayOneReadyNamed': 'How are your feet today, {name}?',
  'notifications.dayOneReadyBody': 'Choose a short session.',
  'notifications.dayOneStill': 'A moment for your feet?',
  'notifications.dayOneStillNamed': '{name}, a moment for your feet?',
  'notifications.dayOneStillBody': 'A few minutes, whenever it suits you.',
  // ── Programme expiry ─────────────────────────────────────────────────────
  // A week before a 3-month pass ends: the only access with a fixed end (a
  // subscription renews). The body is the part that matters. Somebody who
  // reads "your access ends" and nothing else has to assume their logs go with
  // it, and they do not — so the reassurance travels in the same breath.
  'notifications.expiryTitle': 'Your 3-month pass ends in a week',
  'notifications.expiryBody': 'Your progress stays either way.',

  // ── The first week: one push a day, each with its own reason ──────────────
  // See `trial-week.ts`. `{move}` is a move's name as the plan gives it, `{email}`
  // the support address. The plain note is the only one that speaks as people.
  'notifications.trialReadyTitle': 'Day {day} is ready',
  'notifications.trialReadyBody': {
    one: '{count} minute, starting with {move}.',
    other: '{count} minutes, starting with {move}.',
  },
  'notifications.trialNewTitle': 'New today: {move}',
  'notifications.trialNewBody': {
    one: 'One new move. {count} minute in all.',
    other: 'One new move. {count} minutes in all.',
  },
  'notifications.trialCheckTitle': {
    one: 'Your first Foot Check is in {count} day',
    other: 'Your first Foot Check is in {count} days',
  },
  'notifications.trialCheckTodayTitle': 'Your first Foot Check is today',
  'notifications.trialCheckBody': 'Three short tests give you a starting point. Compare your mornings on {date}.',
  'notifications.trialNoteTitle': 'A note from Rahim and Rahman',
  'notifications.trialNoteBody': 'We make Walkito. If anything in these first days is unclear or sore, write to {email}. We read every message.',
  'notifications.trialScoreTitle': 'How did your first steps feel today?',
  'notifications.trialScoreBody': 'Check in with one tap. The short routine is optional.',
  'notifications.trialProgressTitle': 'Your first week so far',
  'notifications.trialProgressBody': 'So far: {sessions}, {minutes}.',
  'notifications.trialWeekInTitle': 'Day {day}: a week in',
  'notifications.trialRestTitle': 'Day {day} is a rest day',
  'notifications.trialRestBody': 'Nothing to do today. Your next session is ready when you are.',
  'notifications.trialPlainBody': 'A few minutes, whenever it suits you.',
  'notifications.countSessions': {
    one: '{count} session',
    other: '{count} sessions',
  },
  'notifications.countMinutes': {
    one: '{count} minute',
    other: '{count} minutes',
  },

  // ── Reminders refused at the system: Home's one-line banner ───────────────
  'notifications.offBanner': 'Reminders are off',
  'notifications.offBannerTurnOn': 'Turn on',
  'notifications.offBannerDismiss': 'Dismiss',
} as const satisfies Record<string, SourceEntry>;
