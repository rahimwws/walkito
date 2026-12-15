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
  welcome: 'lilac',
  hurts: 'peach',
  story: 'sky',
  feet: 'butter',
  plan: 'mint',
};

/** The giving screens whose tint is not faded to the page: the shoe-off, the reward and the reminder. */
export const V3_FULL_TINT: readonly V3StepKey[] = ['hands-on', 'reward', 'notify'];

export function tintOf(step: { key: V3StepKey; chapter: V3Chapter }): { pastel: V3Pastel; full: boolean } {
  return { pastel: V3_CHAPTER_TINT[step.chapter], full: V3_FULL_TINT.includes(step.key) };
}
