/**
 * What the app knows about a person's days, said back to them: Walkito's line
 * about yesterday, the "why today's plan" sheet, the history in each part's
 * sheet, the days under the answered check-in, the card for the morning after
 * a long day on the feet, and Progress's morning counts, patterns, gait,
 * shoes and week-on-your-feet cards.
 *
 * Every figure here is from Health or the morning check-in and stays on the
 * phone. Never a diagnosis: "you may be sparing a foot", not a condition.
 * `{hours}`, `{km}`, `{limit}`, `{gap}` and `{value}` arrive already formatted
 * in the language (decimal mark, digit grouping).
 */

import type { SourceEntry } from '../entry';

export const INSIGHTS_EN = {
  'home.story.bigRun': 'Yesterday’s {km} km run was your longest in a month.',
  'home.story.bigSport': 'Yesterday: {minutes} min of sport on your feet.',
  'home.story.onFeet': 'Yesterday {hours} h on your feet, past your {limit} h.',
  'home.story.bigDay': 'Yesterday {steps} steps, well over your usual {usual}.',
  'home.story.sleepWeek': 'About {hours} h of sleep a night this week.',
  'home.story.restingHr': 'Your resting heart rate is {bpm} beats above usual.',
  'home.story.strideShorter': 'Your steps have been shorter this week. You may be sparing a foot.',
  'home.story.strideBack': 'Your step length is back to your usual.',
  'home.story.yesterday': 'Yesterday {steps} steps and {hours} h on your feet. A normal day.',
  'home.story.yesterdayNoHours': 'Yesterday {steps} steps. A normal day.',
  'home.story.thenRecovery': 'Today is recovery.',
  'home.story.thenEasier': 'Today is one step easier.',
  'home.why.planLightAlready': 'Today is already a light day, so it stays as planned.',
  'home.why.link': 'Why today’s plan?',
  'home.why.title': 'Why today looks like this',
  'home.why.subIos': 'From Apple Health: yesterday, next to your usual day.',
  'home.why.subAndroid': 'From Health Connect: yesterday, next to your usual day.',
  'home.why.emptyIos': 'No Apple Health data yet. Allow it in Settings, and I’ll fit each day to how yesterday went.',
  'home.why.emptyAndroid': 'No Health Connect data yet. Allow it in Settings, and I’ll fit each day to how yesterday went.',
  'home.why.onFeet': 'On your feet',
  'home.why.steps': 'Steps',
  'home.why.distance': 'Distance',
  'home.why.sport': 'Sport on your feet',
  'home.why.sleep': 'Sleep last night',
  'home.why.stride': 'Step length this week',
  'home.why.restingHr': 'Resting heart rate',
  'home.why.usual': 'usual {value}',
  'home.why.hours': '{value} h',
  'home.why.km': '{value} km',
  'home.why.minutes': '{value} min',
  'home.why.cm': '{value} cm',
  'home.why.bpmDelta': '{value} bpm vs usual',
  'home.why.planLabel': 'Today’s plan',
  'home.why.planAsPlanned': 'As planned: yesterday was within your usual.',
  'home.why.pattern': 'Your mornings are harder after {limit}+ h on your feet, so I watch that line.',
  'home.why.private': 'Read on your phone. Never sent anywhere.',
  'home.readinessInfo.painAvg': '{value}/10',
  'home.readinessInfo.usePain': '7 or more turns the day into 3 seated minutes. 3 above your week steps everything down a level.',
  'home.readinessInfo.useSleep': 'A week of nights under 7 h makes the plan one step gentler.',
  'home.readinessInfo.useSteps': '1.4 times your usual turns the next strength day into recovery.',
  'home.readinessInfo.useLabel': 'What I do with it',
  'home.readinessInfo.recorded': '{count} of {days} days recorded',
  'home.readinessInfo.range7': '7 days',
  'home.readinessInfo.range30': '30 days',
  'home.readinessInfo.average': 'Average {value}',
  'home.readinessInfo.usualIs': 'Usual {value}',
  'home.readinessInfo.insightLabel': 'What it means',
  'home.readinessInfo.painCalmer': 'Calmer than your week, which averaged {avg}/10.',
  'home.readinessInfo.painSorer': 'Sorer than your week, which averaged {avg}/10.',
  'home.readinessInfo.painUsual': 'About your week’s usual, {avg}/10.',
  'home.readinessInfo.sleepShorter': 'Shorter than your usual night of {avg}.',
  'home.readinessInfo.sleepLonger': 'Longer than your usual night of {avg}.',
  'home.readinessInfo.sleepUsualNight': 'About your usual night, {avg}.',
  'home.readinessInfo.stepsBigDay': 'A big day: {ratio} times your usual.',
  'home.readinessInfo.stepsLightDay': 'A light day, under your usual {usual}.',
  'home.readinessInfo.stepsUsualDay': 'Close to your usual {usual}.',
  'home.readinessInfo.noReading': 'Nothing recorded',
  'pages.plan.reasonOnFeet': 'Long hours on your feet yesterday - today is recovery.',
  'pages.plan.reasonBigWorkout': 'Bigger workout than usual yesterday - today is recovery.',
  'pages.plan.reasonRestingHr': 'Resting heart rate is up - today is one step easier.',
  'notifications.planOnFeet': 'More hours on your feet yesterday than your mornings like. Today swaps to recovery.',
  'notifications.planBigWorkout': 'Bigger workout than usual yesterday. Today swaps to recovery.',
  'notifications.onFeetCheck': { one: '{count} hour on your feet. Two minutes for them, right where you stand.', other: '{count} hours on your feet. Two minutes for them, right where you stand.' },
  'progress.patterns.title': 'What your days say',
  'progress.patterns.onFeet': 'Mornings are harder after {limit}+ h on your feet.',
  'progress.patterns.shortSleep': 'After short nights, first steps hurt about {gap} points more.',
  'progress.patterns.workoutHarder': 'The morning after a workout hurts about {gap} points more.',
  'progress.patterns.workoutEasier': 'The morning after a workout hurts about {gap} points less.',
  'progress.patterns.bigSteps': 'After a day of many more steps, mornings hurt about {gap} points more.',
  'progress.patterns.learning': 'Days with Apple Health data and a check-in the next morning: {count} of {need}.',
  'progress.patterns.learningAndroid': 'Days with Health Connect data and a check-in the next morning: {count} of {need}.',
  'progress.patterns.none': 'Nothing stands out in your days yet. That’s good news.',
  'progress.patterns.note': 'From your mornings and Health, on your phone only.',
  'progress.gait.title': 'How you walk',
  'progress.gait.cm': '{value} cm step',
  'progress.gait.shorter': 'Your steps are shorter than usual this week. You may be sparing a foot.',
  'progress.gait.longer': 'Your steps are longer than usual this week.',
  'progress.gait.stable': 'Your step length is at your usual.',
  'progress.gait.learning': 'Learning your usual step. About two weeks of walks.',
  'progress.gait.contact': 'Ground contact {value} ms',
  'progress.gait.stride': 'Run stride {value} m',
  'progress.gait.note': 'Your iPhone measures this on steady walks.',
  'progress.shoes.title': 'Your shoes',
  'progress.shoes.ask': 'When did you get the pair you wear most?',
  'progress.shoes.thisMonth': 'This month',
  'progress.shoes.yearPlus': 'A year or more',
  'progress.shoes.monthsAgo': { one: '{count} month ago', other: '{count} months ago' },
  'progress.shoes.change': 'Change',
  'progress.shoes.noDistanceIos': 'Allow distance in Apple Health and I’ll count their kilometres.',
  'progress.shoes.noDistanceAndroid': 'Allow distance in Health Connect and I’ll count their kilometres.',
  'progress.shoes.km': '~{value} km',
  'progress.shoes.fresh': 'Plenty left. Most pairs start to soften in about {value} km.',
  'progress.shoes.soon': 'Getting there. Most pairs soften between 500 and 800 km.',
  'progress.shoes.due': 'Past 800 km. Time to look at a new pair.',

  // ── Under Home's answered check-in: the days it joins ────────────────────
  // A count, never a verdict: how many days were answered, not how they went.
  // `{days}` is 2 to 14 (day one has its own line), so no plural is needed.
  'home.checkInHistory.count': 'You’ve checked in on {count} of the last {days} days.',
  'home.checkInHistory.first': 'Your first check-in is in. Your days will line up here.',
  'home.checkInHistory.link': 'See your full history',

  // ── Home, the morning after a long day on the feet ───────────────────────
  // An observation from motion data, so "about", never a measurement, and
  // never what the day did to the feet. The routine is offered, not promised.
  'home.longDay.title': {
    one: 'Yesterday you were on your feet for about {count} hour.',
    other: 'Yesterday you were on your feet for about {count} hours.',
  },
  'home.longDay.body': 'A short seated routine is here if your feet would like it.',
  'home.longDay.cta': { one: '{count} minute of relief', other: '{count} minutes of relief' },

  // ── Morning pain card: the range's mornings, counted ─────────────────────
  // The check-in's own two answers and the days nobody answered. Counts.
  'progress.painRowNoPain': 'Mornings with no pain',
  'progress.painRowPain': 'Mornings it hurt',
  'progress.painRowNone': 'Mornings not logged',

  // ── Your week on your feet ───────────────────────────────────────────────
  // `{hours}` is a whole number, already formatted; the unit is abbreviated,
  // so it does not agree. `{weekday}` is the day's full name from the system.
  'progress.onFeet.title': 'Your week on your feet',
  'progress.onFeet.average': 'about {hours} h',
  'progress.onFeet.averageCaption': 'On your feet a day, on average',
  /** The small tag on the dashed line across the bars. */
  'progress.onFeet.avgTag': 'avg',
  'progress.onFeet.busiest': 'Your busiest day was {weekday}, about {hours} h.',
  'progress.onFeet.note': 'An estimate from your steps. It stays on your phone.',
  'progress.onFeet.waiting': 'After two days of walking with your phone, your week shows up here.',
  'progress.onFeet.connectIos': 'Connect Apple Health and your week on your feet shows up here.',
  'progress.onFeet.connectAndroid': 'Connect Health Connect and your week on your feet shows up here.',
  'progress.onFeet.connectCtaIos': 'Connect Apple Health',
  'progress.onFeet.connectCtaAndroid': 'Connect Health Connect',
  'progress.onFeet.dayA11y': '{weekday}: about {hours} h',
  'progress.onFeet.dayEmptyA11y': '{weekday}: nothing recorded',
} as const satisfies Record<string, SourceEntry>;
