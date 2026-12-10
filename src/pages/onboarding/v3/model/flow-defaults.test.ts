import { describe, expect, test } from 'bun:test';
import { createElement, type ReactElement } from 'react';

import { ShotikSwitch, useConfig, useFlow, type Flow } from '@/shotik/switch';

import { V3_FLOW_DEFAULTS, paywallReached, stepsOfFlow } from './flow-defaults';
import { V3_STEPS } from './steps';

/** React's own server renderer runs the hooks for real (the app ships no
 * test renderer, and react-dom has no type declarations here). */
const { renderToString } = require('react-dom/server') as { renderToString: (element: ReactElement) => string };

/** Today's onboarding, written out: the v3 screens in order, every one shown. */
const TODAY = [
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
];

/** What `useFlow(V3_FLOW_DEFAULTS)` and the offering hook give a component on its render. */
function render(): { flow: Flow; offering: string } {
  let seen: { flow: Flow; offering: string } | null = null;
  function Probe() {
    seen = { flow: useFlow(V3_FLOW_DEFAULTS), offering: useConfig('paywall.offering', V3_FLOW_DEFAULTS.offering!) };
    return null;
  }
  renderToString(createElement(Probe));
  if (seen == null) throw new Error('not rendered');
  return seen;
}

function expectToday({ flow, offering }: { flow: Flow; offering: string }) {
  expect(flow).toEqual({ steps: TODAY.map((id) => ({ id })), paywallAfter: 'plan-reveal', offering: 'trial' });
  expect(offering).toBe('trial');
  // The table the engine runs is today's, row for row.
  const steps = stepsOfFlow(flow);
  expect(steps).toHaveLength(V3_STEPS.length);
  steps.forEach((step, i) => expect(step).toBe(V3_STEPS[i]));
  // The paywall comes after the last screen only.
  TODAY.forEach((_, i) => expect(paywallReached(steps, i, flow.paywallAfter)).toBe(i === TODAY.length - 1));
}

describe('the v3 onboarding through Shotik Flow, with no config', () => {
  test('before Shotik is configured, useFlow(defaults) is today\'s onboarding exactly', () => {
    expectToday(render());
  });

  test('with the config unreachable, useFlow(defaults) is today\'s onboarding exactly', async () => {
    const store = new Map<string, string>();
    ShotikSwitch.configure({
      appKey: 'test',
      userId: () => 'someone',
      storage: { get: (k) => store.get(k) ?? null, set: (k, v) => void store.set(k, v) },
      fetch: (() => Promise.reject(new Error('offline'))) as unknown as typeof fetch,
      track: () => undefined,
    });
    await ShotikSwitch.ready();
    expectToday(render());
  });
});
