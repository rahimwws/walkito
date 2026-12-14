/**
 * Which pastel a screen stands on (spec D1, D2): a chapter is a place, so
 * the chapter's pastel is behind every screen of it. The welcome is lilac
 * (Walkito itself), her pain is peach, her story sky, her feet butter, her
 * plan mint. Three giving screens keep the tint to the bottom, with the
 * mascot as the hero. Pure, and tested; the engine gives it to `V3Screen`.
 */
import type { V3Pastel } from '@/shared/config';

import type { V3Chapter, V3StepKey } from './steps';

export const V3_CHAPTER_TINT: Readonly<Record<V3Chapter, V3Pastel>> = {
  start: 'sky',
  session: 'lilac',
  you: 'peach',
  week: 'mint',
};

/** The giving screens whose tint is not faded to the page: the shoe-off, the reward and the reminder. */
export const V3_FULL_TINT: readonly V3StepKey[] = [];

/** The question screens stand on the plain page, as Headspace's and Cal AI's do: the colour is for the screens that have a picture. */
export const V3_PLAIN: readonly V3StepKey[] = ['safety', 'pain', 'morningPain', 'role'];

export function tintOf(step: { key: V3StepKey; chapter: V3Chapter }): { pastel: V3Pastel | undefined; full: boolean } {
  return { pastel: V3_PLAIN.includes(step.key) ? undefined : V3_CHAPTER_TINT[step.chapter], full: V3_FULL_TINT.includes(step.key) };
}
