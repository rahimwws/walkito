import { describe, expect, test } from 'bun:test';

import { getConfig, getFlow } from '@/shotik/switch';

import { flowIdOf, v3FlowDefaults, v3StepsOf } from './remote-flow';
import { V3_STEPS, V3_STEP_KEYS } from './steps';

/** The offering the onboarding's paywall sells today (`OFFERINGS.trial`). */
const TODAY_OFFERING = 'trial';

describe('the v3 onboarding as a Shotik Flow', () => {
  // The switch is never configured here: no app key, no server, no stored
  // config. That is "config unavailable", and every read falls to its default.
  const defaults = v3FlowDefaults(TODAY_OFFERING);

  test('the defaults are today\'s table: every step, in order, the paywall after the last', () => {
    expect(defaults.steps.map((step) => step.id)).toEqual(V3_STEP_KEYS.map(flowIdOf));
    expect(defaults.paywallAfter).toBe('onboarding#plan-reveal');
    expect(defaults.offering).toBe(TODAY_OFFERING);
  });

  test('useFlow(defaults) with config unavailable yields today\'s steps exactly', () => {
    const flow = getFlow(defaults);
    expect(flow.steps.map((step) => step.id)).toEqual(V3_STEP_KEYS.map(flowIdOf));
    // No copy or image is replaced: each screen draws its own, as before.
    for (const step of flow.steps) expect(Object.keys(step)).toEqual(['id']);
    expect(flow.paywallAfter).toBe('onboarding#plan-reveal');
    expect(flow.offering).toBe(TODAY_OFFERING);

    const table = v3StepsOf(flow);
    expect(table).toHaveLength(V3_STEPS.length);
    // The very same rows: kinds, chapters and skip rules included.
    table.forEach((row, i) => expect(row).toBe(V3_STEPS[i]));
  });

  test('useConfig(\'paywall.offering\') with config unavailable is today\'s offering', () => {
    expect(getConfig('paywall.offering', TODAY_OFFERING)).toBe(TODAY_OFFERING);
  });

  test('the onboarding ends at the step the paywall follows', () => {
    const table = v3StepsOf({ steps: defaults.steps, paywallAfter: flowIdOf('source') });
    expect(table[table.length - 1].key).toBe('source');
    expect(table).toHaveLength(V3_STEP_KEYS.indexOf('source') + 1);
  });

  test('an order or a hidden step from Shotik is followed; unknown ids are passed over', () => {
    const steps = [{ id: flowIdOf('welcome') }, { id: 'onboarding#retired' }, { id: flowIdOf('role') }, { id: flowIdOf('pain') }];
    expect(v3StepsOf({ steps }).map((row) => row.key)).toEqual(['welcome', 'role', 'pain']);
    expect(v3StepsOf({ steps: [{ id: 'nothing-known' }] })).toBe(V3_STEPS);
  });
});
