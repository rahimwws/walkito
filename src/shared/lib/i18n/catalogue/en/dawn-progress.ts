/**
 * The Progress screen's Dawn pass: the first-steps hero, its empty state, the plan's recorded
 * adaptations and the section titles. English is the source; the others are typed from it.
 */

import type { SourceEntry } from '../entry';

export const DAWN_PROGRESS_EN = {
  'dawnProgress.firstSteps.title': 'Pain on your first steps',
  'dawnProgress.firstSteps.scale': '0 means no pain, 10 the worst pain. A lower line means easier mornings.',
  'dawnProgress.axis.worst': '10 — worst pain',
  'dawnProgress.axis.none': '0 — no pain',
  'dawnProgress.average': 'Average',
  'dawnProgress.baseline.title': 'Where you started',
  'dawnProgress.baseline.body': 'Start on {date}: {value}/10',
  'dawnProgress.milestones': 'Plan milestones',
  'dawnProgress.needMornings': 'Based on your morning check-ins.',
  'dawnProgress.needTest': 'Measured at your next test.',
  'dawnProgress.empty.title': 'No check-ins yet',
  'dawnProgress.empty.body': 'Once you log how your first steps feel, they appear here as a line. Nothing is filled in for you.',
  'dawnProgress.empty.next': 'Next check-in',
  'dawnProgress.empty.later': 'Check-in {n}',
  'dawnProgress.plan.title': 'How your plan has adapted',
  'dawnProgress.plan.steppedBack': {
    one: 'Set {count} step back from the written plan.',
    other: 'Set {count} steps back from the written plan.',
  },
  'dawnProgress.plan.calf': 'More room for the calf and soleus, from where you said it hurts.',
  'dawnProgress.plan.hip': 'Hip work brought forward, from where you said it hurts.',
  'dawnProgress.tests.title': 'Foot Check reports',
  'dawnProgress.showing.title': 'Showing up',
} as const satisfies Record<string, SourceEntry>;
