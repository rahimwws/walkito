import { describe, expect, test } from 'bun:test';

import { getFlow } from '@/shotik/switch';

import { V3_FLOW_DEFAULTS, V3_PAYWALL_OFFERING, flowIdOf, stepsOfFlow } from './remote-flow';
import { V3_STEPS, V3_STEP_KEYS } from './steps';

/**
 * With nothing configured (no app key, no network) Shotik has no config, and
 * `useFlow` returns `getFlow(defaults)`: today's onboarding, exactly.
 */
describe('the v3 onboarding through Shotik Flow, config unavailable', () => {
  const flow = getFlow(V3_FLOW_DEFAULTS);

  test('the flow is the defaults: every step, in today\'s order, nothing hidden, no copy or image added', () => {
    expect(flow.steps).toEqual(V3_STEP_KEYS.map((key) => ({ id: flowIdOf(key) })));
  });

  test('the paywall follows the last step and the offering is the trial one, as today', () => {
    expect(flow.paywallAfter).toBe(flowIdOf('plan-reveal'));
    expect(flow.offering).toBe(V3_PAYWALL_OFFERING);
    expect(V3_PAYWALL_OFFERING).toBe('trial');
  });

  test('the step table it gives is today\'s, row for row', () => {
    const steps = stepsOfFlow(flow);
    expect(steps).toBe(V3_STEPS);
    expect(steps.map((step) => step.key)).toEqual([...V3_STEP_KEYS]);
  });
});

describe('the step table from a flow', () => {
  test('follows the flow\'s order and leaves out what it hides', () => {
    const steps = stepsOfFlow({ steps: [{ id: flowIdOf('pain') }, { id: flowIdOf('welcome') }] });
    expect(steps.map((step) => step.key)).toEqual(['pain', 'welcome']);
  });

  test('ends at the step the paywall follows', () => {
    const steps = stepsOfFlow({ ...getFlow(V3_FLOW_DEFAULTS), paywallAfter: flowIdOf('name') });
    expect(steps.at(-1)?.key).toBe('name');
  });

  test('nothing it knows gives today\'s table', () => {
    expect(stepsOfFlow({ steps: [{ id: 'unknown' }] })).toBe(V3_STEPS);
  });
});
