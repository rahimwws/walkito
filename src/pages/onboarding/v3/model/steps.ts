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

/** The stretches of the flow, in order. The index is the `act` analytics value. */
export const V3_CHAPTERS = ['start', 'session', 'you', 'week'] as const;
export type V3Chapter = (typeof V3_CHAPTERS)[number];

/** What a screen is, as the spec's table names it (`onboarding_step_viewed.kind`). */
export type V3StepKind = 'map' | 'choice' | 'multi' | 'slider' | 'exercise' | 'reveal';

/**
 * The screens of the first run, in order: what she wants and the safety
 * question, then the free two minutes, and only after them the questions that
 * make the plan hers (all skippable) and the week it gives her.
 */
export const V3_STEP_KEYS = ['goals', 'safety', 'first-session', 'pain', 'morningPain', 'role', 'plan-reveal'] as const;
export type V3StepKey = (typeof V3_STEP_KEYS)[number];

export type V3Step = {
  /** Stable: an analytics identifier, the saved place and the answer's key. */
  key: V3StepKey;
  kind: V3StepKind;
  chapter: V3Chapter;
  /** Stepped over, in both directions, when true for these answers. */
  skipWhen?: (answers: V3Answers) => boolean;
  /** Drawn with the header but no back button, and not a place back goes to. */
  noBack?: boolean;
  /** May be passed without an answer: the header carries "Skip". */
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

const painless = (answers: V3Answers) => !hurts(answers);

/** The first free session is on record (or was passed on), so a return does not offer it again. */
export function sessionSettled(answers: V3Answers): boolean {
  const value = first(answers, 'first-session');
  return value === 'done' || value === 'passed';
}

export const V3_STEPS: readonly V3Step[] = [
  { key: 'goals', kind: 'multi', chapter: 'start' },
  { key: 'safety', kind: 'multi', chapter: 'start' },
  { key: 'first-session', kind: 'exercise', chapter: 'session', noBack: true, skipWhen: sessionSettled },
  { key: 'pain', kind: 'map', chapter: 'you', optional: true },
  { key: 'morningPain', kind: 'slider', chapter: 'you', skipWhen: painless },
  { key: 'role', kind: 'choice', chapter: 'you', optional: true },
  { key: 'plan-reveal', kind: 'reveal', chapter: 'week' },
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
  if (key === 'pain' && !hurts(next)) delete next.morningPain;
  if (key === 'role' && JSON.stringify(answers.role) !== JSON.stringify(value)) {
    delete next.day;
    delete next.runner;
  }
  return next;
}

/** The answers worth a chart (`onboarding_answered`). Nothing about a body. */
export const V3_ANSWERS_TRACKED = ['role'] as const;
export type V3TrackedAnswer = (typeof V3_ANSWERS_TRACKED)[number];
