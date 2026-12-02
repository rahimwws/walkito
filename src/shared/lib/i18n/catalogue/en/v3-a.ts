/**
 * Onboarding v3, group A: the English copy of its screens, from the design spec
 * (spec/copy.en.json). Whole sentences; `[word]` is the one violet span
 * (`splitHighlight`). Keys are `v3.<screen>.<part>`.
 *
 * The six other languages re-export this until the translator pass
 * (`TODO-TRANSLATE` in each `v3-a.ts`); a plural entry has its forms written
 * out there. Add keys to this file only for the screens of group A.
 */
import type { SourceEntry } from '../entry';

export const V3_A_EN = {
  'v3.welcome.hello': 'Hi, I’m Walkito.',
  'v3.welcome.title': 'Sore feet? Let’s build [your plan].',
  'v3.welcome.sub': 'Tell me where it hurts, try one move, and get a plan made for your feet.',
  'v3.welcome.time': 'About 5 minutes',
  'v3.welcome.cta': 'Let’s start',
  'v3.welcome.signIn': 'Already have an account? Sign in',
  'v3.pain.ask': 'Where does it hurt most days?',
  'v3.pain.hint': 'Tap the spot. You can pick up to {count}.',
  'v3.pain.full': 'That’s {count}. Tap one again to take it off.',
  'v3.pain.none': 'Nothing hurts right now',
  'v3.pain.ctaEmpty': 'Tap where it hurts',
  'v3.pain.replyHeel': 'The heel. This plan was written for it.',
  'v3.pain.replyFoot': 'Got it. That’s where your plan starts.',
  'v3.pain.replyAchilles': 'The Achilles. Your plan loads it slowly.',
  'v3.pain.replyCalf': 'The calf. It pulls on everything below it.',
  'v3.pain.replyShin': 'The shin. We’ll build up gently.',
  'v3.pain.replyNone': 'No pain right now. A good time to build.',
  'v3.side.askFoot': 'Which foot?',
  'v3.side.askLeg': 'Which leg?',
  'v3.side.reply': '{place}. Got it.',
  'v3.morning.ask': 'How sore were your first steps this morning?',
  'v3.morning.min': 'No pain',
  'v3.morning.max': 'Worst',
  'v3.morning.ctaEmpty': 'Slide to your number',
  'v3.morning.cta': 'That’s my number',
  'v3.morning.zero': 'Zero. Let’s keep it that way.',
  'v3.morning.mild': 'Small, but it’s there every morning.',
  'v3.morning.middle': 'Enough to change how your day starts.',
  'v3.morning.hard': 'That’s a hard way to start a day.',
  'v3.morning.a11y': 'First steps this morning, {score} out of 10',
  'v3.start.title': 'This is your [starting point].',
  'v3.start.whyTitle': 'Why the first steps?',
  'v3.start.whyHeel': 'This kind of pain is usually worst on the first steps after rest. That’s why I ask about your mornings, and why your plan starts before you stand up.',
  'v3.start.whyOther': 'Your first steps show how your legs are doing before the day gets a say. That’s the number we’ll watch together.',
  'v3.start.whyNoneTitle': 'A good time to start',
  'v3.start.whyNone': 'There’s nothing to calm down first, so your plan can go straight to building strength.',
  'v3.start.recheck': 'I’ll ask about your first steps each morning. On {date} we compare.',
  'v3.start.recheckNone': 'On {date}, three short tests will show how your feet are doing.',
  'v3.duration.ask': 'How long has it been hurting?',
  'v3.duration.hint': 'Roughly is fine.',
  'v3.duration.replyWeeks': 'Caught early. We’ll start gently.',
  'v3.duration.replyMonths': 'A few months. Long enough to be tired of it.',
  'v3.duration.replyYear': 'Most of a year. That wears on a person.',
  'v3.duration.replyLonger': 'Over a year. That’s a long time to put up with it.',
  'v3.safety.ask': 'One safety check. Any of these right now?',
  'v3.safety.ctaNone': 'None of these',
  'v3.safety.replyNone': 'Good. Then we start the usual way.',
  'v3.safety.replyNumb': 'Noted. Your plan will take extra care of your feet.',
  'v3.safety.sheetTitle': 'Thank you for telling me.',
  'v3.safety.sheetDoctor': 'Please have a doctor look at this before you start. If it came on suddenly or is severe, call emergency services. Your first week will be done sitting down.',
  'v3.safety.sheetSeated': 'Your first week will be done sitting down, so nothing has to carry your weight. If it isn’t getting better, have a doctor look at it.',
  'v3.safety.sheetCta': 'I understand',
  'v3.tried.ask': 'What have you tried so far?',
} as const satisfies Record<string, SourceEntry>;
