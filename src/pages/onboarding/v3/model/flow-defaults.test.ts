import { describe, expect, test } from 'bun:test';

import { getConfig, getFlow } from '@/shotik/switch';

import { v3FlowDefaults, v3StepsOf } from './flow-defaults';
import { V3_STEPS, V3_STEP_KEYS } from './steps';

/** The offering the onboarding readies for its paywall today (`OFFERINGS.trial`). */
const TODAY_OFFERING = 'trial';

describe('the v3 onboarding on Shotik Flow, with no remote config', () => {
  const defaults = v3FlowDefaults(TODAY_OFFERING);
  // The switch is never configured here: config is unavailable, as offline.
  const flow = getFlow(defaults);

  test("the defaults are today's steps, in today's order, all shown", () => {
    expect(defaults.steps.map((step) => step.id)).toEqual([...V3_STEP_KEYS]);
    expect(flow.steps.map((step) => step.id)).toEqual([...V3_STEP_KEYS]);
  });

  test('no copy replaces the translations, and each picture step keeps its one bundled image', () => {
    for (const step of flow.steps) {
      expect(step.title).toBeUndefined();
      expect(step.body).toBeUndefined();
      expect(step.cta).toBeUndefined();
    }
    const images = Object.fromEntries(flow.steps.filter((step) => step.image != null).map((step) => [step.id, step.image]));
    expect(images).toEqual({ 'proof-research': 'heel_raise_towel', toe: 'toe-lift', bunion: 'bunion', 'first-move': 'fascia_stretch' });
  });

  test("the paywall follows the last step, and the offering is today's", () => {
    expect(flow.paywallAfter).toBe('plan-reveal');
    expect(flow.offering).toBe(TODAY_OFFERING);
    expect(getConfig('paywall.offering', TODAY_OFFERING)).toBe(TODAY_OFFERING);
  });

  test("the step table the onboarding runs is today's table itself", () => {
    expect(v3StepsOf(flow)).toBe(V3_STEPS);
  });
});

describe('a remote flow', () => {
  const ids = (keys: string[]) => keys.map((id) => ({ id }));

  test('ends at the step the paywall follows', () => {
    const steps = v3StepsOf({ steps: ids([...V3_STEP_KEYS]), paywallAfter: 'name' });
    expect(steps.map((step) => step.key)).toEqual(V3_STEP_KEYS.slice(0, V3_STEP_KEYS.indexOf('name') + 1));
  });

  test('keeps the welcome first and drops steps it hides or does not know', () => {
    const steps = v3StepsOf({ steps: ids(['pain', 'welcome', 'unknown', 'plan-reveal']) });
    expect(steps.map((step) => step.key)).toEqual(['welcome', 'pain', 'plan-reveal']);
  });
});
