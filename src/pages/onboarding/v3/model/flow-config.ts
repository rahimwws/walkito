/**
 * The v3 onboarding as Shotik Flow keys. Every step is `onboarding#<key>`; its defaults are today's table and today's strings, so
 * with no config (or any failure) `planV3Flow` returns `V3_STEPS` itself and no override. Config can hide, reorder and re-word a
 * step, and end the flow after a step (the paywall follows, `finishOnboardingV3`). The skip-by-answers rules are untouched.
 */

import type { Key } from '@/shared/lib/i18n/catalogue/types';
import { ShotikFlow, type FlowDefaults, type FlowResult } from '@/shotik/flow';

import { V3_STEPS, type V3Step, type V3StepKey } from './steps';

export const V3_FLOW_PREFIX = 'onboarding#';

type Copy = { title?: Key; body?: Key; cta?: Key };

/** Where each step's title, body and button live in the catalogue. Steps not listed keep their copy. */
export const V3_COPY_KEYS: Partial<Record<V3StepKey, Copy>> = {
  welcome: { title: 'v3.welcome.title', body: 'v3.welcome.sub', cta: 'v3.welcome.cta' },
  pain: { title: 'v3.pain.ask' },
  morningPain: { title: 'v3.morning.ask', cta: 'v3.morning.cta' },
  'starting-point': { title: 'v3.start.title' },
  duration: { title: 'v3.duration.ask' },
  safety: { title: 'v3.safety.ask' },
  tried: { title: 'v3.tried.ask' },
  'proof-research': { cta: 'v3.proof.cta' },
  goals: { title: 'v3.goals.ask' },
  role: { title: 'v3.role.ask' },
  runner: { title: 'v3.runner.ask' },
  'hands-on': { title: 'v3.hands.title', body: 'v3.hands.sub', cta: 'v3.hands.cta' },
  toe: { title: 'v3.toe.ask' },
  'first-move': { title: 'v3.move.title', cta: 'v3.move.cta' },
  reward: { title: 'v3.reward.title', body: 'v3.reward.sub', cta: 'v3.reward.cta' },
  name: { title: 'v3.name.ask', cta: 'v3.name.cta' },
  wake: { title: 'v3.wake.ask', cta: 'v3.wake.cta' },
  notify: { cta: 'v3.notify.cta' },
  planDays: { title: 'v3.rhythm.ask', cta: 'v3.rhythm.cta' },
  source: { title: 'v3.source.ask' },
  building: { title: 'v3.building.title', cta: 'v3.building.cta' },
  'plan-reveal': { cta: 'v3.reveal.cta' },
};

const idOf = (key: string) => V3_FLOW_PREFIX + key;

/** The welcome carries the tracking question and always opens the flow: it can be re-worded, not hidden or moved. */
const PINNED = 'welcome';

export function v3FlowDefaults(t: (key: Key) => string, steps: readonly V3Step[] = V3_STEPS): FlowDefaults {
  return {
    steps: steps.map((step) => {
      const keys = V3_COPY_KEYS[step.key] ?? {};
      return {
        id: idOf(step.key),
        ...(keys.title && { title: t(keys.title) }),
        ...(keys.body && { body: t(keys.body) }),
        ...(keys.cta && { cta: t(keys.cta) }),
      };
    }),
  };
}

export type V3Plan = { steps: readonly V3Step[]; overrides: Readonly<Record<string, string>> };

export function applyV3Flow(defaults: FlowDefaults, flow: FlowResult, steps: readonly V3Step[] = V3_STEPS): V3Plan {
  const byId = new Map(steps.map((step) => [idOf(step.key), step]));
  const base = new Map(defaults.steps.map((step) => [step.id, step]));
  const pinned = idOf(PINNED);
  const wanted = flow.steps.filter((step) => step.id !== pinned);
  const listed = [...(byId.has(pinned) ? [{ id: pinned }] : []), ...wanted];
  let rows = listed.map((step) => byId.get(step.id)).filter((row): row is V3Step => row != null);
  const end = flow.paywallAfter == null ? -1 : listed.findIndex((step) => step.id === flow.paywallAfter);
  if (end >= 0) rows = rows.slice(0, end + 1);
  const overrides: Record<string, string> = {};
  for (const step of listed) {
    const keys = V3_COPY_KEYS[(step.id.slice(V3_FLOW_PREFIX.length) as V3StepKey)];
    const was = base.get(step.id);
    const now = flow.steps.find((candidate) => candidate.id === step.id);
    if (!keys || !was || !now) continue;
    for (const field of ['title', 'body', 'cta'] as const) {
      const key = keys[field];
      if (key && now[field] !== undefined && now[field] !== was[field]) overrides[key] = now[field];
    }
  }
  const unchanged = rows.length === steps.length && rows.every((row, i) => row === steps[i]);
  return { steps: unchanged ? steps : rows.length > 0 ? rows : steps, overrides };
}

export function planV3Flow(t: (key: Key) => string, steps: readonly V3Step[] = V3_STEPS): V3Plan {
  const defaults = v3FlowDefaults(t, steps);
  return applyV3Flow(defaults, ShotikFlow.resolve(defaults), steps);
}
