/**
 * The first run and the single Home hero: goal, safety and the free first session in the
 * onboarding, the week it reveals, Home's one start card and its one offer.
 * English is the source; the others are typed from it.
 */

import type { SourceEntry } from '../entry';

export const FIRST_RUN_EN = {
  'firstRun.continue': 'Continue',
  'firstRun.goals.title': 'What brings you to Walkito?',
  'firstRun.goals.sub': 'Pick what matters to you. Your first two minutes are free, with no account.',
  'firstRun.safety.sub': 'Tick anything that applies. Nobody is turned away.',
  'firstRun.session.title': 'Your first two minutes',
  'firstRun.session.body': 'Slow and easy, close to a chair. Stop whenever you like.',
  'firstRun.session.stoppedBody': 'You stopped, and that’s fine. Pick it up where you left off, or come back later.',
  'firstRun.session.careTitle': 'Please check with a doctor first',
  'firstRun.session.careBody': 'Have a doctor look at this before you start. If you’d still like to try, the two minutes are done sitting down, and you can stop at any time.',
  'firstRun.session.careStart': 'Try it sitting down',
  'firstRun.session.careMeta': '2 min · seated',
  'firstRun.session.free': 'Free',
  'firstRun.session.later': 'Not now',
  'firstRun.session.meta': '{minutes} min · starts with {move}',
  'firstRun.session.start': 'Start my 2 minutes',
  'firstRun.session.resume': 'Continue',
  'firstRun.week.cta': 'Open my week',
  'firstRun.week.chipDone': 'First session done',
  'firstRun.week.chipReady': 'Your week is ready',
  'firstRun.week.title': 'Your first week',
  'firstRun.week.explain': 'Built around your goal: “{goal}”. Skip or stop anything that doesn’t feel right.',
  'firstRun.week.dayOneDone': 'Your first two minutes · done',
  'firstRun.week.listTitle': 'This week',
  'firstRun.week.freeTitle': 'Tomorrow morning is free',
  'firstRun.week.freeBody': 'A short first-steps routine for when you get out of bed. No purchase needed.',
  'firstRun.week.fine': 'Stop any move that hurts.',
  'sessionDone.progress.label': 'Today’s session',
  'sessionDone.progress.value': '{done}/{total} min',
  'sessionDone.progress.a11y': '{done} of {total} minutes done',
  'offer3.week.eyebrow': 'Your personal week',
  'offer3.week.title': 'Keep [your week] going.',
  'offer3.week.sub': 'Your next sessions follow how your first steps felt.',
  'home.hero.day1Title': 'Your first two minutes',
  'home.hero.doneLine': 'Nice work today. Rest is part of it.',
  'home.hero.firstStepsMeta': 'Morning routine · {minutes}',
  'home.hero.planTitle': { one: 'Today’s session · {count} move', other: 'Today’s session · {count} moves' },
  'home.hero.tomorrowFree': 'Tomorrow at {time}: your morning routine, free.',
  'home.hero.today': 'Today',
  'home.hero.tomorrow': 'Tomorrow at {time}',
  'home.weekOffer.title': 'Your personal week',
  'home.weekOffer.body': 'Your next sessions follow how your first steps felt. See your week.',
  'home.weekOffer.cta': 'See my week',
  'home.weekOffer.close': 'Dismiss',
} as const satisfies Record<string, SourceEntry>;
