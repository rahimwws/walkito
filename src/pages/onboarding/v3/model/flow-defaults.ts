/**
 * The v3 onboarding as Shotik Flow sees it: today's steps, in today's order,
 * all shown, the paywall after the last one, and the offering the onboarding
 * readies for it. These are the defaults `useFlow` falls back to whenever no
 * remote config is there, so with none the flow is exactly the table in
 * `./steps`.
 *
 * Copy is not part of the defaults: every screen's words come from the
 * translations (`useT`), per language, and a single string here would replace
 * them. Images are the one bundled picture each picture step draws.
 *
 * No React Native import: loaded by the tests under bun.
 */
import type { Flow, FlowDefaults } from '@/shotik/switch';

import { V3_STEPS, type V3Step } from './steps';

/** The bundled picture each step draws today, by step key. */
const V3_STEP_IMAGES: Readonly<Record<string, string>> = {
  'proof-research': 'heel_raise_towel',
  toe: 'toe-lift',
  bunion: 'bunion',
  'first-move': 'fascia_stretch',
};

/** Today's flow: `offering` is the RevenueCat offering the onboarding readies
 * for its paywall (`OFFERINGS.trial`). */
export function v3FlowDefaults(offering: string): FlowDefaults {
  return {
    steps: V3_STEPS.map((step) => {
      const image = V3_STEP_IMAGES[step.key];
      return image == null ? { id: step.key } : { id: step.key, image, images: [image] };
    }),
    paywallAfter: V3_STEPS[V3_STEPS.length - 1].key,
    offering,
  };
}

/**
 * The step table a flow describes: its steps, in its order, that this table
 * has, up to and including the one the paywall follows (the onboarding's end
 * is where the paywall opens). The welcome always stays first. With the
 * defaults, `V3_STEPS` itself.
 */
export function v3StepsOf(flow: Flow): readonly V3Step[] {
  const rows = flow.steps.flatMap((shown) => V3_STEPS.filter((step) => step.key === shown.id));
  const welcome = V3_STEPS[0];
  const ordered = [welcome, ...rows.filter((step) => step !== welcome)];
  const end = flow.paywallAfter == null ? -1 : ordered.findIndex((step) => step.key === flow.paywallAfter);
  const steps = end >= 0 ? ordered.slice(0, end + 1) : ordered;
  const same = steps.length === V3_STEPS.length && steps.every((step, i) => step === V3_STEPS[i]);
  return same ? V3_STEPS : steps;
}
