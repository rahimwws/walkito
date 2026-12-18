import { expect, test } from 'bun:test';

import { pose, sample, topology } from './motion';

test('a stretch can tint the arrow and arch without altering the WALK-50 mesh or its default marks', () => {
  const id = 'fascia_stretch';
  const net = topology(id);
  for (const time of [0, 0.25, 0.5, 0.75, 1]) {
    const { amount, direction } = sample(id, 'enter', time)!;
    const standard = pose(id, net, amount, direction);
    const stretch = pose(id, net, amount, direction, '#135D53');
    expect(amount).toBeCloseTo(0.5 - 0.5 * Math.cos(Math.PI * time));
    expect(standard.after[1].color).toBe('#5D39C7');
    expect(stretch).toEqual({ ...standard, after: [standard.after[0], { ...standard.after[1], color: '#135D53' }] });
  }
});
