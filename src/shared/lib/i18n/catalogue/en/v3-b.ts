/**
 * Onboarding v3, group B: the English copy of its screens, from the design spec
 * (spec/copy.en.json). Whole sentences; `[word]` is the one violet span
 * (`splitHighlight`). Keys are `v3.<screen>.<part>`.
 *
 * The six other languages re-export this until the translator pass
 * (`TODO-TRANSLATE` in each `v3-b.ts`); a plural entry has its forms written
 * out there. Add keys to this file only for the screens of group B.
 */
import type { SourceEntry } from '../entry';

export const V3_B_EN = {
  'v3.proof.title': 'Support helps a foot. [Training] changes it.',
  'v3.proof.titleNoPain': 'Feet are full of small muscles. [Training] keeps them strong.',
  'v3.proof.lineInsoles': 'Insoles hold your arch up. They don’t make it stronger.',
  'v3.proof.lineRest': 'Rest calms a sore foot. It doesn’t make it stronger.',
  'v3.proof.lineStretching': 'Stretching loosens. Strength is the other half.',
  'v3.proof.lineShoes': 'Good shoes cushion your foot. They don’t train it.',
  'v3.proof.linePhysio': 'Physio sets the direction. Daily practice does the work.',
  'v3.proof.lineNothing': 'Starting fresh is fine. Foot muscles respond to small daily work.',
  'v3.proof.lineNoPain': 'Like any muscle, they weaken with little to do and respond to small daily work.',
  'v3.proof.fact': 'In one trial, slow heavy heel raises eased pain sooner than stretching alone.',
  'v3.proof.source': 'Source',
  'v3.proof.honest': 'Walkito’s exercises come from published research and the 2023 heel pain guideline. The app itself hasn’t been tested in a trial.',
  'v3.proof.cta': 'Makes sense',
  'v3.goals.ask': 'What do you want back?',
  'v3.goals.ctaEmpty': 'Pick at least one',
  'v3.goals.replyMornings': 'Easier mornings. That’s what we’ll work toward.',
  'v3.goals.replyWalk': 'Walking without a second thought. That’s what we’ll work toward.',
  'v3.goals.replyShift': 'Standing through your day. That’s what we’ll work toward.',
  'v3.goals.replyRuns': 'Longer runs. That’s what we’ll work toward.',
  'v3.goals.replyShoes': 'The shoes you like. That’s what we’ll work toward.',
  'v3.goals.replyEvenings': 'Evenings on your feet. That’s what we’ll work toward.',
  'v3.role.ask': 'What keeps you on your feet most days?',
  'v3.role.replyWalking': 'Walking it is. Your plan is built around it.',
  'v3.role.replyFeet': 'Long days on your feet. Your plan fits before or after work.',
  'v3.role.replyRunning': 'A runner. Your plan will fit around your runs.',
  'v3.role.replyBoth': 'Running and a job on your feet. That’s a lot of load. We’ll plan for it.',
  'v3.day.replySit8': 'Lots of sitting. Feet get little to do, so we’ll give them some.',
  'v3.day.replySit4': 'A bit of both. A good base to build on.',
  'v3.day.replyFeet': 'On your feet all day. Then short sessions are the way.',
  'v3.runner.ask': 'What kind of runner are you?',
  'v3.runner.replyNew': 'Welcome to running. We’ll start one step lighter.',
  'v3.runner.reply': 'Got it. Your plan will fit around your runs.',
  'v3.hands.title': 'Now let’s look at [your feet].',
  'v3.hands.sub': 'Sit down and take off one shoe and sock. Two quick checks, then one move to try.',
  'v3.hands.subChecksOnly': 'Sit down and take off one shoe and sock. Two quick checks.',
  'v3.hands.cta': 'Shoe’s off',
  'v3.hands.skip': 'I can’t right now',
  'v3.toe.ask': 'Can you lift just your big toe?',
  'v3.toe.hint': 'Foot flat on the floor. Keep the other four toes down and try.',
  'v3.toe.replyYes': 'Nice. That toe pulls its weight.',
  'v3.toe.replyOther': 'No problem. That toe gets its own exercise.',
  'v3.bunion.replyNo': 'Straight toes. Noted.',
  'v3.bunion.replyYes': 'Noted. Your plan adds toe work for it.',
  'v3.bunion.replyUnsure': 'No problem. It changes nothing for now.',
} as const satisfies Record<string, SourceEntry>;
