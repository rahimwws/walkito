import { describe, expect, test } from 'bun:test';

import { V3_STEPS } from './steps';
import { tintOf } from './tint';

describe('the tint of each screen', () => {
  test('every screen has a pastel by its chapter', () => {
    const pastels = V3_STEPS.map((step) => step.key + ':' + tintOf(step).pastel);
    expect(pastels).toContain('welcome:lilac');
    expect(pastels).toContain('pain:peach');
    expect(pastels).toContain('safety:sky');
    expect(pastels).toContain('role:butter');
    expect(pastels).toContain('building:mint');
    expect(pastels).toContain('plan-reveal:mint');
  });

  test('three screens keep their tint to the bottom', () => {
    const full = V3_STEPS.filter((step) => tintOf(step).full).map((step) => step.key);
    expect(full).toEqual(['hands-on', 'reward', 'notify']);
  });
});
