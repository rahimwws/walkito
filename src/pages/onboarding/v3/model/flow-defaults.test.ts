import { describe, expect, test } from 'bun:test';

import { getFlow } from '../../../../shotik/switch';
import { V3_DEFAULT_OFFERING, V3_FLOW_DEFAULTS, stepsOfFlow } from './flow-defaults';
import { V3_STEPS, V3_STEP_KEYS } from './steps';

describe('the v3 onboarding as Shotik Flow defaults', () => {
  test('with no config, useFlow(defaults) gives today\'s steps exactly', () => {
    // The switch is never configured here: config is unavailable.
    const flow = getFlow(V3_FLOW_DEFAULTS);
    expect(flow.steps.map((step) => step.id)).toEqual([...V3_STEP_KEYS]);
    expect(stepsOfFlow(flow)).toEqual(V3_STEPS);
    stepsOfFlow(flow).forEach((step, i) => expect(step).toBe(V3_STEPS[i]));
    expect(flow.paywallAfter).toBe('plan-reveal');
    expect(flow.offering).toBe(V3_DEFAULT_OFFERING);
    expect(flow.offering).toBe('trial');
  });

  test('the flow\'s order and visibility pick rows of the table', () => {
    const rows = stepsOfFlow({ steps: [{ id: 'pain' }, { id: 'welcome' }, { id: 'retired' }] });
    expect(rows.map((step) => step.key)).toEqual(['pain', 'welcome']);
    expect(stepsOfFlow({ steps: [] })).toBe(V3_STEPS);
  });
});
