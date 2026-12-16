import { expect, setSystemTime, spyOn, test } from 'bun:test';

import { kv } from '@/shared/lib/storage';

import { PASS_PRODUCTS, PRODUCTS } from './purchase';
import {
  isTrialWindowKnown,
  isWeekTrial,
  noteStoreTrial,
  subscribeTrialWindow,
  trialDay,
  trialDayOf,
  trialWindow,
  trialWindowOf,
  type TrialWindow,
} from './trial-start';

const day = 86_400_000;
const startedAt = new Date(2026, 10, 10, 21, 30).getTime();
const expiresAt = startedAt + 7 * day;
const productId = PRODUCTS.annualTrial;
const trial = { startedAt, expiresAt, productId, willRenew: true };
const entitlement = {
  periodType: 'trial',
  isActive: true,
  latestPurchaseDateMillis: startedAt,
  expirationDateMillis: expiresAt,
  productIdentifier: productId,
  store: 'APP_STORE',
  ownershipType: 'PURCHASED',
  willRenew: true,
} as const;

test('a week crosses a clock change; an accelerated sandbox or a longer trial is not a free week', () => {
  for (const change of [-3_600_000, 0, 3_600_000]) {
    expect(isWeekTrial({ ...trial, expiresAt: expiresAt + change })).toBe(true);
  }
  for (const duration of [10 * 60_000, 3 * day, 6 * day, 8 * day, 14 * day, 30 * day]) {
    expect(isWeekTrial({ ...trial, expiresAt: startedAt + duration })).toBe(false);
  }
  for (const month of [2, 9]) {
    const date = month === 2 ? 6 : 30;
    const start = new Date(2026, month, date, 23, 55).getTime();
    const midnight = new Date(2026, month, date + 5).getTime();
    expect(trialDayOf(start, midnight - 1)).toBe(5);
    expect(trialDayOf(start, midnight)).toBe(6);
  }
});

test('cold confirmation, restore, renewal-only changes, late cache answers, conversion and expiry', () => {
  const now = startedAt + 5 * day;
  const request = new Date(now).toISOString();
  const older = new Date(now - 1000).toISOString();
  setSystemTime(now);
  const timers = spyOn(globalThis, 'setTimeout');
  const changes: (TrialWindow | null)[] = [];
  const off = subscribeTrialWindow(() => changes.push(trialWindow()));
  try {
    expect(isTrialWindowKnown()).toBe(false);
    expect(trialWindow()).toBeNull();
    noteStoreTrial(undefined, older);
    expect(isTrialWindowKnown()).toBe(true);
    expect(isTrialWindowKnown(now)).toBe(false);
    expect(changes).toEqual([null]);
    noteStoreTrial(entitlement, request);
    expect(isTrialWindowKnown(now)).toBe(true);
    const restored = trialWindow();
    expect(restored).toEqual(trial);
    expect(trialDay()).toBe(6);
    noteStoreTrial({ ...entitlement }, request);
    expect(trialWindow()).toBe(restored);
    expect(changes).toHaveLength(2);
    noteStoreTrial({ ...entitlement, willRenew: false }, request);
    noteStoreTrial(entitlement, older);
    expect(changes).toEqual([null, trial, { ...trial, willRenew: false }]);
    expect(trialDay()).toBe(6);
    noteStoreTrial({ ...entitlement, periodType: 'NORMAL' }, request);
    noteStoreTrial(entitlement, older);
    expect(trialDay()).toBeNull();
    expect(trialWindow()).toBeNull();
    noteStoreTrial({ ...entitlement, store: 'PLAY_STORE', periodType: 'TRIAL' }, request);
    expect(trialWindow()).toEqual(trial);
    const [expire, delay] = timers.mock.calls.at(-1)!;
    expect(delay).toBe(2 * day);
    setSystemTime(expiresAt - 1);
    expect(trialWindow()).toEqual(trial);
    setSystemTime(expiresAt);
    if (typeof expire !== 'function') throw new Error('No expiry timer');
    expire();
    expect(trialWindow()).toBeNull();
    expect(trialDay()).toBeNull();
    expect(changes.slice(-3)).toEqual([null, trial, null]);
    off();
    noteStoreTrial({ ...entitlement, expirationDateMillis: expiresAt + 1 }, request);
    expect(changes).toHaveLength(6);
    noteStoreTrial(entitlement, 'not a request date');
    expect(trialWindow()).toBeNull();
  } finally {
    off();
    noteStoreTrial(undefined, request);
    kv.remove('purchase/trial-started-at');
    kv.remove('purchase/trial-running');
    timers.mockRestore();
    setSystemTime();
  }
});

test('no review window from a bad date, the wrong period, a grant, shared access or a one-time purchase', () => {
  const now = startedAt + 5 * day;
  const excluded: Partial<NonNullable<Parameters<typeof noteStoreTrial>[0]>>[] = [
    { isActive: false },
    { periodType: 'INTRO' },
    { periodType: 'PREPAID' },
    { latestPurchaseDateMillis: NaN },
    { latestPurchaseDateMillis: now + 1 },
    { expirationDateMillis: null },
    { expirationDateMillis: Infinity },
    { expirationDateMillis: now },
    { productIdentifier: ' ' },
    { productIdentifier: PRODUCTS.lifetime },
    { productIdentifier: `${PASS_PRODUCTS.android}:buy` },
    { ownershipType: 'FAMILY_SHARED' },
    { store: 'PROMOTIONAL' },
    { store: 'TEST_STORE' },
  ];
  expect(trialWindowOf(entitlement, now)).toEqual(trial);
  for (const invalid of excluded) expect(trialWindowOf({ ...entitlement, ...invalid }, now)).toBeNull();
});
