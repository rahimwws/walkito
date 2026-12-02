/**
 * Onboarding v3, group D: the English copy of its screens, from the design spec
 * (spec/copy.en.json). Whole sentences; `[word]` is the one violet span
 * (`splitHighlight`). Keys are `v3.<screen>.<part>`.
 *
 * The six other languages re-export this until the translator pass
 * (`TODO-TRANSLATE` in each `v3-d.ts`); a plural entry has its forms written
 * out there. Add keys to this file only for the screens of group D.
 */
import type { SourceEntry } from '../entry';

export const V3_D_EN = {
  'v3.chrome.back': 'Back',
  'v3.chrome.progress': 'Part {part} of {total}',
  'v3.chrome.next': 'Next',
  'v3.stamp.count': 'Stamp {count} of {total}',
  'v3.stamp.a11y': 'New stamp on your plan',
  'v3.card.title': 'Your plan',
  'v3.card.titleNamed': '{name}’s plan',
  'v3.card.where': 'Where it hurts',
  'v3.card.noPain': 'No pain right now',
  'v3.card.firstSteps': 'First steps',
  'v3.card.firstStepsValue': '{score} out of 10',
  'v3.card.start': 'Week one',
  'v3.card.startStandard': 'Standard start',
  'v3.card.startGentle': 'Starts gently',
  'v3.card.startSeated': 'Starts seated',
  'v3.card.toward': 'Working toward',
  'v3.card.rhythm': 'Rhythm',
  'v3.card.rhythmValue': '{days} · {minutes}',
  'v3.card.morning': 'Before your first step',
  'v3.card.morningValue': 'Every day at {time}',
  'v3.building.title': 'Putting your plan together…',
  'v3.building.done': 'Your plan is ready.',
  'v3.building.cta': 'See my plan',
  'v3.building.a11ySkip': 'Double tap to skip the animation',
  'v3.reveal.eyebrow': 'Your plan is ready',
  'v3.reveal.statWeeks': { one: '[{count}] week', other: '[{count}] weeks' },
  'v3.reveal.statMinutes': { one: '[{count}] minute a day', other: '[{count}] minutes a day' },
  'v3.reveal.statDays': { one: '[{count}] day a week', other: '[{count}] days a week' },
  'v3.reveal.aheadTitle': 'What happens next',
  'v3.reveal.today': 'Today',
  'v3.reveal.todayText': 'Day 1 is free: your first full session.',
  'v3.reveal.tomorrow': 'Tomorrow, {time}',
  'v3.reveal.tomorrowText': 'Your first-step routine: 2 minutes, still in bed.',
  'v3.reveal.recheckText': 'Three short tests to see what has changed.',
  'v3.reveal.cardTitle': 'Made from your answers',
  'v3.reveal.cta': 'Start my plan',
} as const satisfies Record<string, SourceEntry>;
