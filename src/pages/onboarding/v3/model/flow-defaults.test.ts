import { describe, expect, mock, test } from 'bun:test';

// `useFlow` reaches React through `require`; a stand-in that runs the hook
// once, as a first render does, keeps React Native out of the test.
mock.module('react', () => ({
  useReducer: (_: unknown, initial: number) => [initial, () => undefined],
  useRef: <T,>(current: T) => ({ current }),
  useEffect: () => undefined,
}));

const { getFlow, useFlow } = await import('@/shotik/switch');
const { V3_PAYWALL_AFTER, flowIdOf, stepsOfFlow, v3FlowDefaults } = await import('./flow-defaults');
const { V3_STEPS, V3_STEP_KEYS } = await import('./steps');

describe('the v3 onboarding through Shotik Flow, with no config', () => {
  test("useFlow(defaults) yields today's screens exactly: every one, in order, nothing hidden", () => {
    const flow = useFlow(v3FlowDefaults('trial'));
    expect(flow.steps.map((step) => step.id)).toEqual(V3_STEP_KEYS.map(flowIdOf));
    expect(flow.steps).toEqual(V3_STEP_KEYS.map((key) => ({ id: flowIdOf(key) })));
    expect(stepsOfFlow(flow)).toEqual(V3_STEPS);
    expect(stepsOfFlow(flow).map((step) => step.key)).toEqual([...V3_STEP_KEYS]);
  });

  test("the paywall comes where it does today, after the plan reveal, on today's offering", () => {
    const flow = useFlow(v3FlowDefaults('trial'));
    expect(V3_PAYWALL_AFTER).toBe('onboarding#plan-reveal');
    expect(flow.paywallAfter).toBe('onboarding#plan-reveal');
    expect(flow.offering).toBe('trial');
  });

  test('getFlow gives the same as the hook', () => {
    expect(getFlow(v3FlowDefaults('trial'))).toEqual(useFlow(v3FlowDefaults('trial')));
  });
});

describe('stepsOfFlow', () => {
  test('follows the order, ends at the paywall, and passes over ids it does not know', () => {
    const steps = stepsOfFlow({
      steps: [{ id: 'onboarding#pain' }, { id: 'onboarding#welcome' }, { id: 'nope' }, { id: 'onboarding#name' }, { id: 'onboarding#wake' }],
      paywallAfter: 'onboarding#name',
    });
    expect(steps.map((step) => step.key)).toEqual(['pain', 'welcome', 'name']);
  });

  test('a flow with nothing it knows is the table as written', () => {
    expect(stepsOfFlow({ steps: [] })).toEqual(V3_STEPS);
  });
});
