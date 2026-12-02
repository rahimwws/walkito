/**
 * The v3 onboarding, as a table: every screen, in order.
 *
 * A row is a screen. `key` is what the screen is known by everywhere else:
 * the analytics step (`onboarding_step_viewed`), the saved place, the answer
 * it writes (`answers[key]`) and the development link (`?onboardingStep=`).
 * Where v3 asks a question the classic flow asks, it keeps the classic key
 * and the classic values, so one funnel reads both and the plan is built by
 * the same rules (`../../model/intake`). `kind` picks the component that
 * draws it (`ui/registry`), `chapter` is the stretch of the flow it belongs
 * to, and `skipWhen` steps over it, in both directions, for somebody it does
 * not apply to.
 *
 * Adding a screen is a row here, a component, and its line in the registry;
 * the engine (`ui/onboarding-v3-page`) is not touched.
 *
 * No React Native import: `flow.ts` and the tests load this file under bun.
 */

/** An answer as kept: a choice is a list of values, anything else a string. */
export type V3Answer = string | string[];
export type V3Answers = Readonly<Record<string, V3Answer>>;

/** The stretches of the flow, in order. The index is the `act` analytics value. */
export const V3_CHAPTERS = ['you', 'feet', 'plan', 'ready'] as const;
export type V3Chapter = (typeof V3_CHAPTERS)[number];

/** What draws a step. One component per kind (`ui/registry`). */
export type V3StepKind =
  | 'welcome'
  /** One of several, or any number: the options are `V3_QUESTIONS[key]`. */
  | 'choice'
  /** Where it hurts, on the leg. */
  | 'pain'
  /** The first steps this morning, 0 to 10. */
  | 'morning-pain'
  /** When she gets up. */
  | 'wake'
  /** The notification ask. */
  | 'notify'
  | 'name'
  /** The plan being put together. Moves on by itself. */
  | 'building'
  /** The last screen: the plan is ready. Its button ends the onboarding. */
  | 'finish';

export type V3Step = {
  /** Stable: an analytics identifier, the saved place and the answer's key. */
  key: string;
  kind: V3StepKind;
  chapter: V3Chapter;
  /** Stepped over, in both directions, when true for these answers. */
  skipWhen?: (answers: V3Answers) => boolean;
  /** Drawn with no header over it: no back button, no progress bar, and so
   * not one of the screens the bar measures (`progressOf`). */
  bare?: boolean;
  /** May be passed without an answer. */
  optional?: boolean;
};

/** Whether anything at all was marked on the pain step besides "nothing".
 * The classic flow's rule (`hurts` in `../../model/steps`, which loads
 * icons and so cannot be imported here). */
export function hurts(answers: V3Answers): boolean {
  const pain = answers.pain;
  return Array.isArray(pain) && pain.some((value) => value !== 'none');
}

const painless = (answers: V3Answers) => !hurts(answers);

/**
 * PROVISIONAL: the foundation's minimal path, so the whole flow runs from the
 * welcome to the paywall. The design spec decides the real one.
 */
export const V3_STEPS: readonly V3Step[] = [
  { key: 'welcome', kind: 'welcome', chapter: 'you', bare: true },
  { key: 'role', kind: 'choice', chapter: 'you' },
  { key: 'pain', kind: 'pain', chapter: 'feet' },
  { key: 'side', kind: 'choice', chapter: 'feet', skipWhen: painless },
  { key: 'duration', kind: 'choice', chapter: 'feet', skipWhen: painless },
  { key: 'morningPain', kind: 'morning-pain', chapter: 'feet', skipWhen: painless },
  { key: 'safety', kind: 'choice', chapter: 'feet', skipWhen: painless },
  { key: 'planDays', kind: 'choice', chapter: 'plan' },
  { key: 'planMinutes', kind: 'choice', chapter: 'plan' },
  { key: 'equipment', kind: 'choice', chapter: 'plan' },
  { key: 'wake', kind: 'wake', chapter: 'plan' },
  { key: 'notify', kind: 'notify', chapter: 'plan' },
  { key: 'name', kind: 'name', chapter: 'ready', optional: true },
  { key: 'building', kind: 'building', chapter: 'ready', bare: true },
  { key: 'finish', kind: 'finish', chapter: 'ready', bare: true },
];

/**
 * What the flow starts from, as the classic one does: the morning number's
 * middle, and the recommended middle of each time pick, so those screens only
 * ask for a tap where the default is not wanted.
 */
export const V3_SEED: V3Answers = {
  morningPain: '5',
  planDays: ['days5'],
  planMinutes: ['min5'],
};

/** The answers worth a chart (`onboarding_answered`). Nothing about a body. */
export const V3_ANSWERS_TRACKED = ['source', 'role', 'runner'] as const;
export type V3TrackedAnswer = (typeof V3_ANSWERS_TRACKED)[number];
