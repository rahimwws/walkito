import { describe, expect, test } from 'bun:test';

import { V3_STEPS } from './steps';
import { tintOf } from './tint';

describe('the tint of each screen', () => {
  test('every screen has a pastel by its chapter', () => {
    const pastels = V3_STEPS.map((step) => step.key + ':' + tintOf(step).pastel);
    expect(pastels).toContain('goals:sky');
    expect(pastels).toContain('safety:sky');
    expect(pastels).toContain('first-session:lilac');
    expect(pastels).toContain('pain:peach');
    expect(pastels).toContain('role:peach');
    expect(pastels).toContain('plan-reveal:mint');
  });

  test('no screen keeps its tint to the bottom', () => {
    expect(V3_STEPS.filter((step) => tintOf(step).full)).toEqual([]);
  });
});
