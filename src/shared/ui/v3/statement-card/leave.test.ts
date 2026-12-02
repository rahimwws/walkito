import { describe, expect, test } from 'bun:test';

import { leaveTarget } from './leave';

describe('a statement card answered', () => {
  test('yes leaves to the right and no to the left, turned the same way', () => {
    const yes = leaveTarget('yes', 350, false);
    const no = leaveTarget('no', 350, false);
    expect(yes.x).toBeGreaterThan(0);
    expect(no.x).toBe(-yes.x);
    expect(no.rotate).toBe(-yes.rotate);
    expect(Math.abs(yes.x)).toBeGreaterThan(350 / 2);
  });

  test('under Reduce Motion it stays where it is', () => {
    expect(leaveTarget('yes', 350, true)).toEqual({ x: 0, rotate: 0 });
    expect(leaveTarget('no', 350, true)).toEqual({ x: 0, rotate: 0 });
  });
});
