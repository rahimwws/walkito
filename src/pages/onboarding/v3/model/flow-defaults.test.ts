import { describe, expect, test } from 'bun:test';

import { useConfig, useFlow } from '@/shotik/switch';

import { DEFAULT_PAYWALL_OFFERING, ONBOARDING_FLOW_DEFAULTS, stepsOf } from './flow-defaults';
import { V3_STEPS, V3_STEP_KEYS } from './steps';

/** The engine's own call, with no remote config. */
function flowWithoutConfig() {
  const offering = useConfig('paywall.offering', DEFAULT_PAYWALL_OFFERING);
  return useFlow({ ...ONBOARDING_FLOW_DEFAULTS, offering });
}

describe('useFlow(defaults) with config unavailable', () => {
  test("yields today's steps exactly: the same rows, in the same order", () => {
    const steps = stepsOf(flowWithoutConfig().steps);
    expect(steps).toHaveLength(V3_STEPS.length);
    steps.forEach((step, i) => expect(step).toBe(V3_STEPS[i]));
    expect(steps.map((step) => step.key)).toEqual([...V3_STEP_KEYS]);
  });

  test('shows every step and keeps the skip rules', () => {
    const flow = flowWithoutConfig();
    expect(flow.steps.every((step) => step.visible === true)).toBe(true);
    expect(stepsOf(flow.steps).filter((step) => step.skipWhen != null).map((step) => step.key)).toEqual(
      V3_STEPS.filter((step) => step.skipWhen != null).map((step) => step.key),
    );
  });

  test('puts the paywall after the last step, on the trial offering', () => {
    const flow = flowWithoutConfig();
    expect(flow.paywallAfter).toBe('plan-reveal');
    expect(flow.paywallAfter).toBe(V3_STEPS[V3_STEPS.length - 1].key);
    expect(flow.offering).toBe('trial');
  });

  test("keeps today's bundled images", () => {
    const images = Object.fromEntries(flowWithoutConfig().steps.filter((step) => step.image != null).map((step) => [step.id, step.image]));
    expect(images).toEqual({
      'proof-research': 'heel_raise_towel',
      toe: 'toe-lift',
      bunion: 'bunion',
      'first-move': 'fascia_stretch',
    });
  });
});

describe('stepsOf', () => {
  test('follows a remote order and leaves out hidden and unknown steps', () => {
    const steps = stepsOf([{ id: 'welcome' }, { id: 'nope' }, { id: 'role' }, { id: 'pain', visible: false }, { id: 'plan-reveal' }]);
    expect(steps.map((step) => step.key)).toEqual(['welcome', 'role', 'plan-reveal']);
  });

  test("falls back to today's table when nothing would be shown", () => {
    expect(stepsOf([])).toBe(V3_STEPS);
    expect(stepsOf([{ id: 'welcome', visible: false }])).toBe(V3_STEPS);
  });
});
