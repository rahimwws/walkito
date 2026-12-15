import type { SourceEntry } from '../entry';

export const sampleCare = {
  'sampleCare.invitation': 'Try a [40-second stretch]?',
  'sampleCare.prep': 'Sit down and take off one shoe and sock. You’ll need both hands.',
  'sampleCare.optional': 'You can skip this and still get your plan.',
  'sampleCare.later': 'I can’t right now',
  'sampleCare.preview': '40-second preview · Not Day 1',
  'sampleCare.stretch': 'Plantar stretch',
  'sampleCare.caution': 'If it hurts, stop.',
  'sampleCare.stop': 'Stop',
  'sampleCare.pain': 'It hurts',
  'sampleCare.done.title': 'Preview [complete].',
  'sampleCare.done.body': 'This wasn’t Day 1. You may see this stretch in your plan. No need to repeat it now.',
  'sampleCare.tried.title': 'You [gave it a try].',
  'sampleCare.tried.body': 'It’s okay to stop early. There’s nothing to make up.',
  'sampleCare.skipped.title': 'Preview [skipped].',
  'sampleCare.skipped.body': 'We can still build your plan from your answers.',
  'sampleCare.stopped.title': 'Give your foot [a rest].',
  'sampleCare.stopped.body': 'Don’t exercise through pain. At 6 out of 10 or higher, stop.',
} as const satisfies Record<string, SourceEntry>;
