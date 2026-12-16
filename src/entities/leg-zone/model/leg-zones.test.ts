import { expect, test } from 'bun:test';

import { LEG_VIEW, PAIN_ZONES, ZONE_CENTRES, zoneAt } from './leg-zones';

test('each outlined region can be selected at its centre', () => {
  for (const zone of PAIN_ZONES) {
    const { x, y } = ZONE_CENTRES[zone]!;
    expect(zoneAt(x - LEG_VIEW.x, y - LEG_VIEW.y, LEG_VIEW)).toBe(zone);
  }
});

test('a tap inside a visible outline takes precedence over the nearest centre', () => {
  const at = (x: number, y: number) => zoneAt((x - LEG_VIEW.x) / 4, (y - LEG_VIEW.y) / 4, {
    width: LEG_VIEW.width / 4, height: LEG_VIEW.height / 4,
  });
  expect(at(290, 200)).toBe('calf');
  expect(at(260, 1490)).toBe('heel');
  expect(at(530, 1550)).toBe('arch');
  expect(at(620, 1580)).toBe('ball');
  expect(at(662, 1560)).toBe('toes');
  expect(at(850, 400)).toBeNull();
});
