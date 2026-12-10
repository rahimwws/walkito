/**
 * The v3 onboarding as Shotik Flow sees it: today's steps, copy, images,
 * paywall placement and offering, as the defaults `useFlow` falls back to.
 * With the defaults (no remote config), `stepsOf` gives back `V3_STEPS`
 * exactly, so nothing changes until it is changed in Shotik.
 *
 * Copy is given as the i18n keys each screen draws today (the screen
 * translates them), and images as the bundled asset names.
 *
 * No React Native import: tested under bun.
 */
import type { FlowDefaults, FlowStep } from '@/shotik/switch';

import { V3_STEPS, type V3Step, type V3StepKey } from './steps';

/** The RevenueCat offering the paywall opens on today (`OFFERINGS.trial`,
 * the default lineup's offering, which the onboarding also prefetches). */
export const DEFAULT_PAYWALL_OFFERING = 'trial';

/** Today's copy and images per step, by step key. Where a screen's copy
 * depends on the answers, this is the copy shown once the step can be
 * continued (the first-time ask, the enabled button). */
const STEP_CONTENT: Readonly<Record<V3StepKey, Omit<FlowStep, 'id' | 'visible'>>> = {
  welcome: { title: 'v3.welcome.title', body: 'v3.welcome.sub', cta: 'v3.welcome.cta' },
  pain: { title: 'v3.pain.ask', body: 'v3.pain.hint', cta: 'v3.chrome.next' },
  side: { title: 'v3.side.askFoot', cta: 'v3.chrome.next' },
  morningPain: { title: 'v3.morning.ask', cta: 'v3.morning.cta' },
  'starting-point': { title: 'v3.start.title', cta: 'v3.chrome.next' },
  duration: { title: 'v3.duration.ask', body: 'v3.duration.hint', cta: 'v3.chrome.next' },
  safety: { title: 'v3.safety.ask', cta: 'v3.chrome.next' },
  tried: { title: 'v3.tried.ask', cta: 'v3.chrome.next' },
  'proof-research': { title: 'v3.proof.fact', body: 'v3.proof.honest', cta: 'v3.proof.cta', image: 'heel_raise_towel' },
  goals: { title: 'v3.goals.ask', cta: 'story.goals.cta' },
  role: { title: 'v3.role.ask', cta: 'onboarding.cta.continue' },
  day: { title: 'story.day.title', cta: 'onboarding.cta.continue' },
  runner: { title: 'v3.runner.ask', cta: 'onboarding.cta.continue' },
  'hands-on': { title: 'v3.hands.title', body: 'v3.hands.sub', cta: 'v3.hands.cta' },
  toe: { title: 'v3.toe.ask', body: 'v3.toe.hint', cta: 'onboarding.cta.continue', image: 'toe-lift' },
  bunion: { title: 'onboarding.bunion.title', body: 'onboarding.bunion.blurb', cta: 'onboarding.cta.continue', image: 'bunion' },
  'first-move': { title: 'v3.move.title', body: 'v3.move.why', cta: 'v3.move.cta', image: 'fascia_stretch' },
  reward: { title: 'v3.reward.title', body: 'v3.reward.sub', cta: 'v3.reward.cta' },
  name: { title: 'v3.name.ask', body: 'v3.name.hint', cta: 'v3.name.cta' },
  wake: { title: 'v3.wake.ask', cta: 'v3.wake.cta' },
  notify: { title: 'v3.notify.title', cta: 'v3.notify.cta' },
  planDays: { title: 'v3.rhythm.ask', body: 'v3.rhythm.note', cta: 'v3.rhythm.cta' },
  equipment: { title: 'onboarding.equipment.title', cta: 'v3.chrome.next' },
  source: { title: 'v3.source.ask', cta: 'onboarding.cta.continue' },
  building: { title: 'v3.building.title', cta: 'v3.building.cta' },
  'plan-reveal': { title: 'v3.reveal.eyebrow', cta: 'v3.reveal.cta' },
};

/** Today's onboarding: every step in order and shown (the per-answer skip
 * rules stay in `V3_STEPS`), and the paywall after the last one. */
export const ONBOARDING_FLOW_DEFAULTS: FlowDefaults = {
  steps: V3_STEPS.map((step) => ({ id: step.key, visible: true, ...STEP_CONTENT[step.key] })),
  paywallAfter: V3_STEPS[V3_STEPS.length - 1].key,
  offering: DEFAULT_PAYWALL_OFFERING,
};

/**
 * The step table the engine runs, from a flow: its steps in its order, the
 * hidden ones and any id this build has no screen for left out. A flow that
 * leaves nothing to show falls back to today's table, so the onboarding is
 * never empty.
 */
export function stepsOf(steps: readonly FlowStep[]): readonly V3Step[] {
  const byKey = new Map(V3_STEPS.map((step) => [step.key as string, step]));
  const seen = new Set<string>();
  const table: V3Step[] = [];
  for (const flowStep of steps) {
    const step = byKey.get(flowStep.id);
    if (step == null || flowStep.visible === false || seen.has(flowStep.id)) continue;
    seen.add(flowStep.id);
    table.push(step);
  }
  return table.length > 0 ? table : V3_STEPS;
}
