import { describe, expect, test } from 'bun:test';

import { LEG_BOX, LEG_LANDMARKS, landmarkAt, type LegLandmarkKey } from './landmarks';

const keys = Object.keys(LEG_LANDMARKS) as LegLandmarkKey[];

describe('the leg\'s landmarks', () => {
  test('nine zones, the ones a pain answer is made of', () => {
    expect(keys.sort()).toEqual(['achilles', 'ankle', 'arch', 'ball', 'calf', 'dorsum', 'heel', 'tibia', 'toes']);
  });

  test('each is inside the drawing\'s box', () => {
    for (const key of keys) {
      expect(LEG_LANDMARKS[key].x).toBeGreaterThan(0);
      expect(LEG_LANDMARKS[key].x).toBeLessThan(LEG_BOX.width);
      expect(LEG_LANDMARKS[key].y).toBeGreaterThan(0);
      expect(LEG_LANDMARKS[key].y).toBeLessThan(LEG_BOX.height);
    }
  });

  test('they scale with the drawing and mirror for a left leg', () => {
    expect(landmarkAt('heel', LEG_BOX.width)).toEqual({ x: 91, y: 174 });
    expect(landmarkAt('heel', LEG_BOX.width / 2)).toEqual({ x: 45.5, y: 87 });
    expect(landmarkAt('heel', LEG_BOX.width, true)).toEqual({ x: LEG_BOX.width - 91, y: 174 });
  });
});
