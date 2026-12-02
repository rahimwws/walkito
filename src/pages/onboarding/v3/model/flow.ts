/**
 * Moving through the step table: which screen is next, how far along
 * somebody is, where a return lands. Pure, and tested.
 *
 * The flow is indexed into the table as it is written, never into a filtered
 * copy: a filtered list renumbers every step behind an answer the moment the
 * answer changes. Skipping happens at the moment of movement.
 */
import { V3_CHAPTERS, type V3Answer, type V3Answers, type V3Step } from './steps';

export function listOf(answer: V3Answer | undefined): string[] {
  return Array.isArray(answer) ? answer : [];
}

export function applies(step: V3Step, answers: V3Answers): boolean {
  return step.skipWhen?.(answers) !== true;
}

/**
 * The next step in a direction, over anything that does not apply. Null when
 * there is nothing left that way: forward, the flow is over.
 */
export function stepAfter(steps: readonly V3Step[], from: number, forward: boolean, answers: V3Answers): number | null {
  const by = forward ? 1 : -1;
  for (let i = from + by; i >= 0 && i < steps.length; i += by) {
    if (applies(steps[i], answers)) return i;
  }
  return null;
}

export type V3Progress = {
  /** 0 on the first screen, 1 on the last: one continuous bar. */
  value: number;
  /** The same, a segment per chapter that has a screen for this person. */
  chapters: number[];
  /** This screen's place among the ones this person will see, from 1. */
  at: number;
  of: number;
};

/**
 * How far along `index` is, counting only the steps this person will see, so
 * the last screen is always 100%: a bar counted over the whole table stops
 * short for everybody the table skips something for.
 *
 * A chapter's segment counts the screen she is on as reached; the bar counts
 * it as the distance covered. Both are full on the last screen.
 */
export function progressOf(steps: readonly V3Step[], index: number, answers: V3Answers): V3Progress {
  const shown = steps.map((step, i) => ({ step, i })).filter(({ step, i }) => i === index || applies(step, answers));
  const place = Math.max(
    shown.findIndex(({ i }) => i === index),
    0,
  );
  const chapters = V3_CHAPTERS.flatMap((chapter) => {
    const inChapter = shown.map(({ step }, at) => ({ step, at })).filter(({ step }) => step.chapter === chapter);
    if (inChapter.length === 0) return [];
    return [inChapter.filter(({ at }) => at <= place).length / inChapter.length];
  });
  return {
    value: shown.length > 1 ? place / (shown.length - 1) : 1,
    chapters,
    at: place + 1,
    of: shown.length,
  };
}

/**
 * Where a return to the flow lands: the step it was left on, by key, or the
 * next one that applies if that one no longer does. Null for a key this table
 * does not have (a step retired since), and for the first screen: both start
 * at the beginning.
 */
export function landingIndex(steps: readonly V3Step[], key: string, answers: V3Answers): number | null {
  const at = steps.findIndex((step) => step.key === key);
  if (at <= 0) return null;
  const index = applies(steps[at], answers) ? at : (stepAfter(steps, at, true, answers) ?? stepAfter(steps, at, false, answers));
  return index != null && index > 0 ? index : null;
}

/**
 * Whether a step's answer is enough to go on. A choice and the pain map need
 * one answer at least ("nothing hurts" and "none of these" are answers); the
 * rest carry a value from the start or ask for none.
 */
export function answered(step: V3Step, answers: V3Answers): boolean {
  if (step.optional === true) return true;
  if (step.kind === 'choice' || step.kind === 'pain') return listOf(answers[step.key]).length > 0;
  return true;
}
