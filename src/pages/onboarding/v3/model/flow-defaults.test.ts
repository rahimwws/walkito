import { describe, expect, test } from 'bun:test';
import { createElement, type ReactElement } from 'react';

import { OFFERINGS } from '@/entities/purchase/model/purchase';
import { ShotikSwitch, useFlow, type Flow } from '@/shotik/switch';

import { V3_FLOW_DEFAULTS, stepsOfFlow } from './flow-defaults';
import { V3_STEPS, V3_STEP_KEYS } from './steps';

// No type package for react-dom here; only this one function is used.
const { renderToString } = require('react-dom/server') as { renderToString: (element: ReactElement) => string };

/** `useFlow(V3_FLOW_DEFAULTS)` as the onboarding calls it, from inside a render. */
function flowFromHook(): Flow {
  let flow: Flow | null = null;
  function Probe() {
    flow = useFlow(V3_FLOW_DEFAULTS);
    return null;
  }
  renderToString(createElement(Probe));
  if (flow == null) throw new Error('useFlow did not run');
  return flow;
}

/** Today's flow: every step of the table, in order, shown, no copy or image overridden. */
const today: Flow = {
  steps: V3_STEP_KEYS.map((id) => ({ id })),
  paywallAfter: 'plan-reveal',
  offering: OFFERINGS.trial,
};

describe('the v3 onboarding through Shotik Flow', () => {
  test('with config unavailable, useFlow(defaults) yields today\'s steps exactly', async () => {
    const memory = new Map<string, string>();
    ShotikSwitch.configure({
      appKey: 'test',
      storage: { get: (key) => memory.get(key) ?? null, set: (key, value) => void memory.set(key, value) },
      userId: () => 'user-1',
      fetch: (() => Promise.reject(new Error('offline'))) as unknown as typeof fetch,
      track: () => undefined,
    });
    await ShotikSwitch.ready();

    const flow = flowFromHook();
    expect(flow).toEqual(today);
    expect(stepsOfFlow(flow)).toEqual(V3_STEPS);
    expect(stepsOfFlow(flow).map((step) => step.key)).toEqual([...V3_STEP_KEYS]);
  });

  test('the defaults are the table: order, all shown, paywall after the last step, the trial offering', () => {
    expect(V3_FLOW_DEFAULTS.steps.map((step) => step.id)).toEqual([...V3_STEP_KEYS]);
    expect(V3_FLOW_DEFAULTS.paywallAfter).toBe('plan-reveal');
    expect(V3_FLOW_DEFAULTS.offering).toBe(OFFERINGS.trial);
  });
});
