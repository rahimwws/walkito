/**
 * Onboarding v3 (`pages/onboarding/v3`): the light, pastel flow behind the
 * `onboarding_v3` flag.
 *
 * PROVISIONAL. These are the foundation's placeholder screens; the design
 * spec replaces them, and its copy lands here under `v3.<screen>.<part>`.
 * Where a placeholder asks a question the classic flow asks, it reads the
 * classic key (already in every language) and nothing is added here.
 *
 * Until the translator pass the six other languages re-export this object
 * (`TODO-TRANSLATE` in each `v3.ts`). That only holds while no entry here is
 * a plural: a plural entry needs each language's own forms (Russian's `few`),
 * so the language files must be written out before the first one is added.
 *
 * The copy rules of the classic flow hold: no cure, fix, heal, relieve or
 * pain-free; no result promised and no date for one.
 */
export const V3_EN = {
  'v3.welcome.title': 'Stronger feet, a few minutes a day',
  'v3.welcome.body': 'A few questions about your feet and your day, and Walkito builds a plan around them.',
  'v3.welcome.cta': 'Get started',

  // Read out with the progress bar's percentage.
  'v3.progress.label': 'Your progress',

  'v3.building.body': 'Putting your answers together.',

  'v3.finish.title': 'Your plan is ready',
  'v3.finish.body': 'Built from your answers. You can change the days and the minutes any time.',
  'v3.finish.cta': 'See my plan',
};
