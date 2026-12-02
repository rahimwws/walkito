/**
 * The kit gallery's words. Sample text for a developer's page, in English
 * only, that no person sees: a release build never loads the page
 * (`gallery-route.tsx`). It is not catalogue copy, so it is not translated and is
 * written in template literals, which `scripts/verify-i18n.mjs` does not take for user copy.
 */
export const COPY = {
  title: `Kit gallery`,
  back: `Back`,
  replay: `Replay`,
  none: `none`,
  display: [
    `Your plan takes [25 minutes] a week`,
    `A plan that starts [tomorrow] at 6:30 AM`,
    `Stronger arches, calmer mornings, a gentler first step out of bed and [a plan] for every day`,
  ],
  tint: { name: `Screen tint`, note: `V3Screen tint: deep at the top, the pastel at 25%, the page by 50%. Tap one: the tint fades in over the last.` },
  displayNote: `40/44 heavy, three lines; a fourth steps it to 34. One part in violet, from one sentence.`,
  stage: {
    note: `Asks in one pose; an answer changes the pose, replaces the line, then calls back.`,
    ask: `How sore were your first steps this morning?`,
    reply: `Got it. That helps me plan.`,
    answer: `Answer`,
    answered: `Answered`,
    again: `Ask again`,
    below: `Below, on the tint`,
    above: `The bubble over it`,
  },
  scale: {
    note: `0 to 10, a tick at each, the numeral in ink at every value. The mascot's pose follows the band.`,
    min: `No pain`,
    max: `The worst`,
    label: `First steps this morning`,
    value: `out of 10`,
  },
  chips: { three: `3 days`, five: `5 days`, seven: `7 days`, mornings: `Mornings`, evenings: `Evenings` },
  part1: {
    name: `Option cards, buttons, progress`,
    note: `Part 1 of the kit, for the whole picture.`,
    walking: `Everyday walking`,
    running: `Running`,
    recommended: `Recommended`,
    towel: `A towel`,
    continue: `Continue`,
    later: `Maybe later`,
    skip: `Skip`,
  },
  roll: {
    note: `Counts up in 700 ms; the ring follows its progress and closes at 100.`,
    minutes: `minutes`,
    ring: `Ring +`,
    building: `Building your plan`,
  },
  statement: {
    note: `The card leaves towards its answer.`,
    answered: `Answered:`,
    yes: `Yes`,
    no: `No`,
    lines: [
      `My heel hurts most when I take my first steps in the morning.`,
      `I stand for most of my working day.`,
      `I have tried stretching before.`,
    ],
  },
  stat: {
    figure: `1 in 10`,
    body: `People will have heel pain at some point. Most of it gets better with the right exercises.`,
    source: `Foot & Ankle Research`,
    link: `Read the study`,
  },
  banner: { app: `Walkito`, time: `now`, body: `Good morning. Two minutes, still in bed.` },
  confetti: { note: `Once, 1.2 s, behind everything. Nothing under Reduce Motion.` },
} as const;
