import { expect, test } from 'bun:test';

import { answersMorning, morningRoute } from './morning-route';

const deliveredAt = new Date(2026, 11, 16, 7, 0).getTime();
const first = { key: `first-step:${deliveredAt}`, deliveredAt, morning: true };
const plan = { ...first, key: `plan-score:${deliveredAt}` };

test('only an outstanding rating tap can ask for free morning access', () => {
  const route = morningRoute(undefined);
  expect(route.wantsMorning()).toBe(false);
  route.receive({ ...first, key: 'trial-ending', morning: false });
  expect(route.wantsMorning()).toBe(false);
  route.receive(plan);
  expect(route.take(true, false, true)).toBeNull();
  expect(route.wantsMorning()).toBe(true);
  expect(route.take(true, true, false)?.open).toBe(true);
  route.receive(plan);
  expect(route.wantsMorning()).toBe(false);
});

test('a late launch tap waits for foreground and reachable tabs, even if the open window has passed', () => {
  const route = morningRoute(undefined);
  route.receive(first);
  expect(route.take(false, true, false)).toBeNull();
  expect(route.take(true, false, false)).toBeNull();
  route.receive(first);
  expect(route.take(true, true, false)).toEqual({ tap: first, open: true });
  expect(route.take(true, true, true)).toBeNull();
});

test('one plan tap heard live and through the launch response opens once, including across a remount', () => {
  const route = morningRoute(undefined);
  route.receive(plan);
  expect(route.take(true, true, true)).toEqual({ tap: plan, open: true });
  route.receive(plan);
  expect(route.take(true, true, false)).toBeNull();
  const remounted = morningRoute(plan.key);
  remounted.receive(plan);
  expect(remounted.take(true, true, false)).toBeNull();
});

test('a due app open and a racing first-step tap do not navigate twice', () => {
  const route = morningRoute(undefined);
  expect(route.take(false, true, true)).toBeNull();
  expect(route.take(true, false, true)).toBeNull();
  expect(route.take(true, true, true)).toEqual({ tap: null, open: true });
  route.receive(first);
  expect(route.take(true, true, false)).toEqual({ tap: first, open: false });
  route.background();
  route.receive(plan);
  expect(route.take(true, true, false)?.open).toBe(true);
});

test('an unrelated notification keeps its destination even on a due morning', () => {
  const route = morningRoute(undefined);
  const other = { ...first, key: 'on-feet', morning: false };
  route.receive(other);
  expect(route.take(true, true, true)).toEqual({ tap: other, open: false });
  expect(route.take(true, true, true)).toBeNull();
  route.background();
  route.receive(other);
  expect(route.take(true, true, true)).toEqual({ tap: null, open: true });
});

test('a delayed tap may finish its morning but must not cancel a newly booked reminder', () => {
  const late = new Date(2026, 11, 16, 18).getTime();
  expect(answersMorning(deliveredAt, deliveredAt, late)).toBe(true);
  expect(answersMorning(new Date(2026, 11, 17, 7).getTime(), deliveredAt, late)).toBe(false);
  expect(answersMorning(new Date(2026, 11, 16, 19).getTime(), deliveredAt, late)).toBe(false);
  expect(answersMorning(null, deliveredAt, late)).toBe(false);
});
