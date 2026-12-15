/**
 * The first 72 hours: "You're in" starting Day 1, the Day 1 done screen's reminder ask,
 * the trimmed setup, the first week's "New today", Home's week and tomorrow, and the
 * morning score. English is the source; the others are typed from it.
 */

import type { SourceEntry } from '../entry';

export const FIRST72_EN = {
  'offer.welcome.dayOneLine': 'Your routine is ready. Day 1 is two easy minutes, and you can do it on a chair.',
  'offer.welcome.dayOneCta': 'Day 1 is ready · {minutes} min',
  'player.newToday': 'New today',
  'sessionDone.path.newMove': 'Day {day} · New: {move}',
  'sessionDone.ask.title': 'Tomorrow at {time} · 2 minutes in bed. Remind you?',
  'sessionDone.ask.body': 'I’ll send you a reminder tomorrow morning.',
  'sessionDone.ask.granted': 'Done. I’ll send you a reminder tomorrow morning.',
  'sessionDone.ask.passed': 'No problem. Your plan is on Home whenever you want it.',
  'sessionDone.ask.yes': 'Remind me',
  'sessionDone.ask.no': 'Not now',
  'setup.skip': 'Skip',
  'home.today.weekGoal': 'Week {week}: {done} of {goal}',
  'home.today.tomorrowNew': 'New: {move}',
  'home.today.score.low': 'No pain',
  'home.today.score.high': 'Worst pain',
  'home.today.score.a11y': '{n} out of 10',
  'home.today.score.yesterday': 'Pain on your first steps: {from} out of 10 yesterday, {to} today.',
  'home.today.score.compare': 'Pain on your first steps: {from} out of 10 on {date}, {to} today.',
  'home.today.score.lighter': 'That is higher than your last answer, so tomorrow’s session will be lighter.',
  'setup.save.keepNamed': 'Keep your plan safe, {name}',
  'setup.save.keep': 'Keep your plan safe',
} as const satisfies Record<string, SourceEntry>;
