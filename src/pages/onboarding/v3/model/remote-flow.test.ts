import { describe, expect, test } from 'bun:test';
import { createElement, type ReactElement } from 'react';

import { OFFERINGS } from '@/entities/purchase/model/purchase';
import { getFlow, useConfig, useFlow, type Flow } from '@/shotik/switch';

import { V3_FLOW_DEFAULTS, V3_PAYWALL_AFTER, V3_PAYWALL_OFFERING, flowIdOf, v3StepsOf } from './remote-flow';
import { V3_STEPS, V3_STEP_KEYS } from './steps';

// React's own server renderer runs the hooks once; the project has no react-dom types, so it is typed here.
const { renderToString } = require('react-dom/server') as { renderToString: (element: ReactElement) => string };

/** `useFlow` and `useConfig` as a screen calls them, rendered once by React, with the switch never configured: no remote config. */
function rendered(): { flow: Flow; offering: string } {
  let seen: { flow: Flow; offering: string } | null = null;
  function Probe() {
    seen = { flow: useFlow(V3_FLOW_DEFAULTS), offering: useConfig('paywall.offering', V3_PAYWALL_OFFERING) };
    return null;
  }
  renderToString(createElement(Probe));
  if (seen == null) throw new Error('not rendered');
  return seen;
}

describe('the v3 onboarding on Shotik Flow', () => {
  test('the defaults are today\'s flow: every row in order, the paywall after the plan reveal, the trial offering', () => {
    expect(V3_FLOW_DEFAULTS.steps.map((step) => step.id)).toEqual(V3_STEP_KEYS.map((key) => `onboarding#${key}`));
    expect(V3_FLOW_DEFAULTS.paywallAfter).toBe('onboarding#plan-reveal');
    expect(V3_PAYWALL_AFTER).toBe('onboarding#plan-reveal');
    expect(V3_FLOW_DEFAULTS.offering).toBe(OFFERINGS.trial);
  });

  test('useFlow(defaults) with config unavailable yields today\'s steps exactly', () => {
    const { flow, offering } = rendered();
    expect(flow).toEqual({ steps: V3_STEPS.map((step) => ({ id: flowIdOf(step) })), paywallAfter: 'onboarding#plan-reveal', offering: 'trial' });
    expect(offering).toBe(OFFERINGS.trial);

    const mapped = v3StepsOf(flow);
    // The very table, not a copy: order, skip rules, kinds and chapters untouched.
    expect(mapped.steps).toBe(V3_STEPS);
    expect(mapped.paywallAfter).toBe('plan-reveal');
  });

  test('getFlow, which useFlow reads, gives the same with no config', () => {
    expect(v3StepsOf(getFlow(V3_FLOW_DEFAULTS)).steps).toBe(V3_STEPS);
  });

  test('a remote order or hidden screen maps back onto the table; nothing left is today\'s flow', () => {
    const ids = V3_FLOW_DEFAULTS.steps.map((step) => step.id);
    const reordered = v3StepsOf({ steps: [ids[1], ids[0], ...ids.slice(2).filter((id) => id !== 'onboarding#source'), 'onboarding#gone'].map((id) => ({ id })), paywallAfter: 'onboarding#source' });
    expect(reordered.steps.map((step) => step.key)).toEqual([V3_STEPS[1].key, V3_STEPS[0].key, ...V3_STEPS.slice(2).map((step) => step.key).filter((key) => key !== 'source')]);
    expect(reordered.paywallAfter).toBe('plan-reveal');
    expect(v3StepsOf({ steps: [] })).toEqual({ steps: V3_STEPS, paywallAfter: 'plan-reveal' });
  });
});
