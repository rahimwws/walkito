import { expect, test } from 'bun:test';

import { EQUIPMENT } from '@/entities/program';
import { freePreview } from './free-preview';

test('the onboarding preview keeps the first-day dose and omits unavailable equipment', () => {
  const heel = freePreview(['heel']);
  expect(heel?.steps.map((step) => step.exerciseId)).toEqual(['fascia_stretch', 'foot_roll', 'short_foot_seated']);
  expect(heel?.minutes).toBe(3);
  const withoutKit = freePreview(['heel'], EQUIPMENT);
  expect(withoutKit?.steps.map((step) => step.exerciseId)).toEqual(['fascia_stretch', 'short_foot_seated']);
  expect(withoutKit?.minutes).toBe(2);
  const noPain = freePreview([], EQUIPMENT);
  expect(noPain?.position).toBe('in_bed');
  expect(noPain?.steps.map((step) => step.seconds)).toEqual([40, 40, 40]);
});
