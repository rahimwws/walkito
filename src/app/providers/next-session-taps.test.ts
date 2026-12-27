import { expect, test } from 'bun:test';

import { morningRoute } from './morning-route';

test('a session tap waits for the guarded stack, opens once and never interrupts a player', () => {
  const route = morningRoute(undefined, 'home');
  const tap = { key: 'plan-2026-12-28:10', deliveredAt: 10, target: { moment: 'pre_run' }, morning: false };
  route.receive(tap);
  expect(route.wantsSession()).toBe(true);
  expect(route.take(false, true, false)).toBeNull();
  expect(route.take(true, false, false)).toBeNull();
  expect(route.take(true, true, true)).toEqual({ tap, open: true });
  route.receive(tap);
  expect(route.take(true, true, true)).toBeNull();
  route.receive({ ...tap, key: 'warm' }, true);
  expect(route.wantsSession()).toBe(false);
  expect(route.take(true, true, false)?.open).toBe(false);
});
