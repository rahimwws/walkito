/**
 * The v3 onboarding, as a table: every screen, in order (spec A2, A3).
 *
 * A row is a screen. `key` is what the screen is known by everywhere else:
 * the analytics step (`onboarding_step_viewed`), the saved place, the answer
 * it writes (`answers[key]`, with the classic key and the classic values
 * where the question is the classic one, so the plan is built by the same
 * rules, `../../model/intake`) and the development link
 * (`?onboardingStep=<key>`). `kind` is the screen's kind as the spec names it
 * and as analytics reports it; the component that draws a screen is its own
 * file, `ui/steps/<key>-step.tsx`, found by key (`ui/registry`).
 * `chapter` is the stretch of the flow it belongs to (the header's four
 * bars), and `skipWhen` steps over it, in both directions, for somebody it
 * does not apply to.
 *
 * Adding a screen is a row here, a component, and its line in the registry;
 * the engine (`ui/onboarding-v3-page`) is not touched.
 *
 * No React Native import: `flow.ts` and the tests load this file under bun.
 */

/** An answer as kept: a choice is a list of values, anything else a string. */
export type V3Answer = string | string[];
export type V3Answers = Readonly<Record<string, V3Answer>>;

/** The stretches of the flow, in order. The index is the `act` analytics value: 0 is the welcome, which has no bar. */
export const V3_CHAPTERS = ['welcome', 'hurts', 'story', 'feet', 'plan'] as const;
export type V3Chapter = (typeof V3_CHAPTERS)[number];

/** What a screen is, as the spec's table names it (`onboarding_step_viewed.kind`). */
export type V3StepKind =
  | 'hero'
  | 'map'
  | 'choice'
  | 'multi'
  | 'slider'
  | 'summary'
  | 'proof'
  | 'story'
  | 'exercise'
  | 'reward'
  | 'input'
  | 'permission'
  | 'loader'
  | 'reveal';

export const V3_STEP_KEYS = [
  'welcome',
  'pain',
  'side',
  'morningPain',
  'starting-point',
  'duration',
  'safety',
  'tried',
  'proof-research',
  'goals',
  'role',
  'day',
  'runner',
  'hands-on',
  'toe',
  'bunion',
  'first-move',
  'reward',
  'name',
  'wake',
  'notify',
  'planDays',
  'equipment',
  'source',
  'building',
  'plan-reveal',
] as const;
export type V3StepKey = (typeof V3_STEP_KEYS)[number];

export type V3Step = {
  /** Stable: an analytics identifier, the saved place and the answer's key. */
  key: V3StepKey;
  kind: V3StepKind;
  chapter: V3Chapter;
  /** Stepped over, in both directions, when true for these answers. */
  skipWhen?: (answers: V3Answers) => boolean;
  /** Drawn with no header over it: only the welcome. Not one of the screens the bar measures. */
  bare?: boolean;
  /** Drawn with the header but no back button, and not a place back goes to: the loader. */
  noBack?: boolean;
  /** May be passed without an answer. */
  optional?: boolean;
};

const first = (answers: V3Answers, key: string): string | undefined => {
  const value = answers[key];
  return Array.isArray(value) ? value[0] : value;
};

/** Whether anything at all was marked on the pain step besides "nothing".
 * The classic flow's rule (`hurts` in `../../model/steps`, which loads
 * icons and so cannot be imported here). */
export function hurts(answers: V3Answers): boolean {
  const pain = answers.pain;
  return Array.isArray(pain) && pain.some((value) => value !== 'none');
}

/** Whether she picked a safety flag (anything but "none of these"). */
export function safetyFlagged(answers: V3Answers): boolean {
  const safety = answers.safety;
  return Array.isArray(safety) && safety.some((value) => value !== 'none');
}

/** "I can't right now" on the hands-on screen: no checks, no move. */
export function handsOff(answers: V3Answers): boolean {
  return first(answers, 'hands-on') === 'later';
}

const painless = (answers: V3Answers) => !hurts(answers);
const walker = (answers: V3Answers) => first(answers, 'role') === 'walking';
const runs = (answers: V3Answers) => ['running', 'both'].includes(first(answers, 'role') ?? '');

/**
 * The 25 screens of the main path, in order (26 rows: `day` and `runner` are
 * the one screen 12, by role). `notify` is stepped over for somebody the
 * system has already been asked (`notifyAsked`, set by the engine from the
 * system's answer).
 */
export const V3_STEPS: readonly V3Step[] = [
  { key: 'welcome', kind: 'hero', chapter: 'welcome', bare: true },
  { key: 'pain', kind: 'map', chapter: 'hurts' },
  { key: 'side', kind: 'choice', chapter: 'hurts', skipWhen: painless },
  { key: 'morningPain', kind: 'slider', chapter: 'hurts', skipWhen: painless },
  { key: 'starting-point', kind: 'summary', chapter: 'hurts' },
  { key: 'duration', kind: 'choice', chapter: 'story', skipWhen: painless },
  { key: 'safety', kind: 'multi', chapter: 'story', skipWhen: painless },
  { key: 'tried', kind: 'multi', chapter: 'story', skipWhen: painless },
  { key: 'proof-research', kind: 'proof', chapter: 'story' },
  { key: 'goals', kind: 'multi', chapter: 'feet' },
  { key: 'role', kind: 'choice', chapter: 'feet' },
  { key: 'day', kind: 'choice', chapter: 'feet', skipWhen: (answers) => !walker(answers) },
  { key: 'runner', kind: 'choice', chapter: 'feet', skipWhen: (answers) => !runs(answers) },
  { key: 'hands-on', kind: 'story', chapter: 'feet' },
  { key: 'toe', kind: 'choice', chapter: 'feet', skipWhen: handsOff },
  { key: 'bunion', kind: 'choice', chapter: 'feet', skipWhen: handsOff },
  { key: 'first-move', kind: 'exercise', chapter: 'feet', skipWhen: (answers) => handsOff(answers) || safetyFlagged(answers) },
  { key: 'reward', kind: 'reward', chapter: 'feet', skipWhen: handsOff },
  { key: 'name', kind: 'input', chapter: 'plan', optional: true },
  { key: 'wake', kind: 'input', chapter: 'plan' },
  { key: 'notify', kind: 'permission', chapter: 'plan', skipWhen: (answers) => first(answers, 'notifyAsked') === 'yes' },
  { key: 'planDays', kind: 'choice', chapter: 'plan' },
  { key: 'equipment', kind: 'multi', chapter: 'plan' },
  { key: 'source', kind: 'choice', chapter: 'plan', skipWhen: (answers) => first(answers, 'sourceSkipped') === 'yes' },
  { key: 'building', kind: 'loader', chapter: 'plan', noBack: true },
  { key: 'plan-reveal', kind: 'reveal', chapter: 'plan' },
];

/**
 * What the flow starts from, as the classic one does: the morning number's
 * middle (a screen of its own makes it hers by a touch, C04), and the
 * recommended middle of each time pick, so the days-and-minutes screen only
 * asks for a tap where the default is not wanted.
 */
export const V3_SEED: V3Answers = {
  morningPain: '5',
  planDays: ['days5'],
  planMinutes: ['min5'],
};

/**
 * What a change of answer takes with it (spec A3): her pain going to
 * "nothing" removes the answers of the screens that no longer apply, and a
 * different role removes the day and the runner answers.
 */
export function answersAfter(answers: V3Answers, key: string, value: V3Answer): V3Answers {
  const next: Record<string, V3Answer> = { ...answers, [key]: value };
  if (key === 'pain' && !hurts(next)) for (const gone of ['side', 'morningPain', 'duration', 'safety', 'tried']) delete next[gone];
  if (key === 'role' && JSON.stringify(answers.role) !== JSON.stringify(value)) {
    delete next.day;
    delete next.runner;
  }
  return next;
}

/** The answers worth a chart (`onboarding_answered`). Nothing about a body. */
export const V3_ANSWERS_TRACKED = ['source', 'role', 'runner'] as const;
export type V3TrackedAnswer = (typeof V3_ANSWERS_TRACKED)[number];
