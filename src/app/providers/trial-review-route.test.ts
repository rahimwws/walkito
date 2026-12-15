import { expect, test } from 'bun:test';

import type { Subscription } from '@/entities/purchase';

import { matchesReview, trialReviewRoute } from './trial-review-route';

const deliveredAt = new Date(2026, 11, 16, 8).getTime();
const trial = { key: `trial-ending:${deliveredAt}`, deliveredAt, trial: true };
const other = { key: `plan-score:${deliveredAt - 1}`, deliveredAt: deliveredAt - 1, trial: false };

test('a cold response or warm tap before foreground survives an older launch response', () => {
  const route = trialReviewRoute(undefined);
  expect(route.receive(trial)).toBe(true);
  expect(route.receive(other)).toBe(false);
  expect(route.receive(trial)).toBe(false);
  expect(route.foreground(deliveredAt + 90)).toEqual({ deliveredAt, openedAt: deliveredAt + 90 });
  route.background();
  expect(route.receive(trial)).toBe(false);
  expect(route.receive(other)).toBe(false);
  expect(route.foreground(deliveredAt + 100)).toEqual({ openedAt: deliveredAt + 100 });
  expect(trialReviewRoute(trial.key).receive(trial)).toBe(false);
});

test('a different notification takes priority over the day-six fallback; a later review tap is explicit', () => {
  const route = trialReviewRoute(undefined);
  expect(route.foreground(deliveredAt)).toEqual({ openedAt: deliveredAt });
  expect(route.receive(other)).toBe(true);
  expect(route.foreground(deliveredAt + 1)).toBeNull();
  expect(route.receive(trial)).toBe(true);
  expect(route.foreground(deliveredAt + 2)).toEqual({ deliveredAt, openedAt: deliveredAt + 2 });
});

test('a last store check cannot substitute a grant, another subscription or a cancelled or converted trial', () => {
  const window = {
    startedAt: deliveredAt - 5 * 86_400_000,
    expiresAt: deliveredAt + 2 * 86_400_000,
    productId: 'annual',
    willRenew: true,
  };
  const active: Subscription = {
    kind: 'subscription',
    period: 'annual',
    periodType: 'trial',
    store: 'app_store',
    willRenew: true,
    productId: window.productId,
    expiresAt: window.expiresAt,
    managementUrl: null,
    familyShared: false,
  };
  expect(matchesReview(window, active)).toBe(true);
  expect(matchesReview(window, null)).toBe(false);
  for (const change of [
    { kind: 'lifetime' },
    { productId: 'other' },
    { periodType: 'normal' },
    { store: 'other' },
    { willRenew: false },
    { familyShared: true },
    { expiresAt: window.expiresAt - 1 },
  ] satisfies Partial<Subscription>[]) {
    expect(matchesReview(window, { ...active, ...change })).toBe(false);
  }
});
