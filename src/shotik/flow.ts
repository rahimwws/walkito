// Shotik Flow: useFlow(defaults) returns the ordered, visible steps with their copy, the paywall placement and the offering.
// Values come from GET /sdk/v1/config (flow.order, flow.step.<id>.visible|title|body|cta|image, flow.paywall.after, paywall.offering).
// Anything missing, mistyped or unknown is the default, so with config down this returns today's flow exactly.

import { useMemo } from 'react';

import { getConfig, readConfig, useConfig, useConfigVersion } from './switch';

export type FlowStep = { id: string; title?: string; body?: string; cta?: string; image?: string; images?: readonly string[] };
export type FlowDefaults = { steps: readonly FlowStep[]; paywallAfter?: string; offering?: string };
export type FlowResult = { steps: readonly FlowStep[]; paywallAfter: string | undefined; offering: string | undefined };

type Read = (key: string) => unknown;

const text = (value: unknown): string | undefined => (typeof value === 'string' ? value : undefined);

export function resolveFlow(defaults: FlowDefaults, read: Read): FlowResult {
  const byId = new Map(defaults.steps.map((step) => [step.id, step]));
  const order = read('flow.order');
  const first = Array.isArray(order) ? order.filter((id): id is string => typeof id === 'string' && byId.has(id)) : [];
  const ids = [...new Set([...first, ...defaults.steps.map((step) => step.id)])];
  const steps = ids
    .filter((id) => read(`flow.step.${id}.visible`) !== false)
    .map((id) => {
      const base = byId.get(id)!;
      const pick = (field: 'title' | 'body' | 'cta' | 'image') => text(read(`flow.step.${id}.${field}`)) ?? base[field];
      const resolved: FlowStep = { ...base };
      for (const field of ['title', 'body', 'cta', 'image'] as const) {
        const value = pick(field);
        if (value !== undefined) resolved[field] = value;
      }
      return resolved;
    });
  const after = text(read('flow.paywall.after'));
  return {
    steps,
    paywallAfter: after !== undefined && byId.has(after) ? after : defaults.paywallAfter,
    offering: text(read('paywall.offering')) ?? defaults.offering,
  };
}

let registered: FlowDefaults | null = null;

export const ShotikFlow = {
  defaults(defaults: FlowDefaults): FlowDefaults {
    registered = defaults;
    return defaults;
  },
  registered(): FlowDefaults | null {
    return registered;
  },
  resolve(defaults: FlowDefaults): FlowResult {
    return resolveFlow(ShotikFlow.defaults(defaults), readConfig);
  },
};

export function useFlow(defaults: FlowDefaults): FlowResult {
  const version = useConfigVersion();
  return useMemo(() => ShotikFlow.resolve(defaults), [defaults, version]);
}

export { getConfig, useConfig };
