/**
 * Onboarding v3, group C: the English copy of its screens, from the design spec
 * (spec/copy.en.json). Whole sentences; `[word]` is the one violet span
 * (`splitHighlight`). Keys are `v3.<screen>.<part>`.
 *
 * The six other languages re-export this until the translator pass
 * (`TODO-TRANSLATE` in each `v3-c.ts`); a plural entry has its forms written
 * out there. Add keys to this file only for the screens of group C.
 */
import type { SourceEntry } from '../entry';

export const V3_C_EN = {
  'v3.move.eyebrow': 'Try it now · 40 seconds',
  'v3.move.title': 'Your first move: the plantar stretch.',
  'v3.move.stepLeft': 'Cross your left foot over your right knee.',
  'v3.move.stepRight': 'Cross your right foot over your left knee.',
  'v3.move.stepAny': 'Cross one foot over the other knee.',
  'v3.move.stepPull': 'Pull your toes back toward your shin.',
  'v3.move.stepFeel': 'You should feel it along the arch, not the calf.',
  'v3.move.safety': 'Stop if anything hurts sharply.',
  'v3.move.cta': 'Start',
  'v3.move.skip': 'Skip this',
  'v3.move.hold': 'Hold {n} of {total}',
  'v3.move.holding': 'Hold…',
  'v3.move.rest': 'Let go. Breathe.',
  'v3.move.finish': 'I’m done',
  'v3.move.a11ySeconds': { one: '{count} second left', other: '{count} seconds left' },
  'v3.move.why': 'In a 2003 study in the Journal of Bone and Joint Surgery, DiGiovanni and colleagues taught this stretch to be done before the first step of the day. It is an exercise, not a treatment.',
  'v3.reward.title': 'First move, [done].',
  'v3.reward.sub': 'That stretch opens every morning of your plan.',
  'v3.reward.titleChecks': 'Foot check, [done].',
  'v3.reward.subChecks': 'Your plan now knows your toes.',
  'v3.reward.cta': 'Keep going',
  'v3.name.ask': 'What should I call you?',
  'v3.name.placeholder': 'Your first name',
  'v3.name.hint': 'It goes on your plan.',
  'v3.name.ctaSkip': 'Skip',
  'v3.name.cta': 'That’s me',
  'v3.name.reply': 'Good to meet you, {name}.',
  'v3.wake.askMoved': 'That stretch works best before your first step. When do you get up?',
  'v3.wake.ask': 'Your plan opens each day before your first step. When do you get up?',
  'v3.wake.result': 'Tomorrow at [{time}]: 2 minutes, still in bed.',
  'v3.wake.cta': 'That’s when I get up',
  'v3.notify.title': 'Want a nudge at [{time}]?',
  'v3.notify.cta': 'Remind me',
  'v3.notify.notNow': 'Not now',
  'v3.notify.granted': 'Done. See you at {time}.',
  'v3.notify.declined': 'No problem. You can turn these on later in Settings.',
  'v3.rhythm.ask': 'How much time can your feet have?',
  'v3.rhythm.days': 'Days a week',
  'v3.rhythm.minutes': 'Minutes a day',
  'v3.rhythm.total': { one: 'That’s [{count} minute] a week.', other: 'That’s [{count} minutes] a week.' },
  'v3.rhythm.note': 'Small and steady is the point. You can change this any time in Settings.',
  'v3.rhythm.cta': 'That works for me',
  'v3.equipment.ctaNone': 'None of these',
  'v3.equipment.replyNone': 'Nothing needed. A floor and a chair will do.',
  'v3.equipment.replySome': 'Good. I’ll plan around what you have.',
  'v3.source.ask': 'One for us: how did you find Walkito?',
  'v3.source.reply': 'Thank you. Now, your plan.',
} as const satisfies Record<string, SourceEntry>;
