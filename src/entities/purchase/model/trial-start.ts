import { useSyncExternalStore } from 'react';
import type { PurchasesEntitlementInfo } from 'react-native-purchases';

import { setPersonOnce } from '@/shared/lib/analytics';
import { kv } from '@/shared/lib/storage';

import { isPassProduct, LIFETIME_PRODUCT_IDS } from './purchase';

/**
 * When the free trial began, kept so trial days can be read in PostHog.
 *
 * RevenueCat sends the trial's start server-side, but nothing on the person
 * said which day of the trial an open fell on, so "opened on trial day 2, 3,
 * 7" needed a funnel per day. Now the person carries `trial_started_at`
 * (`$set_once`, ISO), and the app's own trial-day events carry
 * `trial_day` while the trial runs.
 *
 * Written from the store's record (the entitlement in its trial period, dated
 * by its latest purchase), so a trial started on another phone or restored
 * counts too.
 */
const STARTED_KEY = 'purchase/trial-started-at';
const RUNNING_KEY = 'purchase/trial-running';
const EXPIRES_KEY = 'purchase/trial-expires-at';

/** The store's answer: the trial is running and began at `startedAt`, or it is
 * not running (`null`). */
export function noteTrial(startedAt: number | null, expiresAt?: number): void {
  kv.set(RUNNING_KEY, startedAt != null);
  if (expiresAt == null) kv.remove(EXPIRES_KEY);
  else kv.set(EXPIRES_KEY, expiresAt);
  if (startedAt == null || !Number.isFinite(startedAt)) return;
  const known = kv.getNumber(STARTED_KEY);
  if (known === startedAt) return;
  kv.set(STARTED_KEY, startedAt);
  setPersonOnce({ trial_started_at: new Date(startedAt).toISOString() });
}

/** Day of the trial `now` falls on, by calendar days on the phone: the start's
 * own day is 1. */
export function trialDayOf(startedAt: number, now: number): number {
  const start = new Date(startedAt);
  const today = new Date(now);
  const startMidnight = new Date(start.getFullYear(), start.getMonth(), start.getDate()).getTime();
  const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  return Math.round((todayMidnight - startMidnight) / 86_400_000) + 1;
}

/** Which day of a running trial it is, or null outside one. */
export function trialDay(now: number = Date.now()): number | null {
  if (kv.getBoolean(RUNNING_KEY) !== true) return null;
  const startedAt = kv.getNumber(STARTED_KEY);
  const expiresAt = kv.getNumber(EXPIRES_KEY);
  if (startedAt == null || now < startedAt || (expiresAt != null && now >= expiresAt)) return null;
  const day = trialDayOf(startedAt, now);
  return day >= 1 ? day : null;
}

export type TrialWindow = {
  readonly startedAt: number;
  readonly expiresAt: number;
  readonly willRenew: boolean;
  readonly productId: string;
};

type TrialEntitlement = Pick<
  PurchasesEntitlementInfo,
  | 'isActive'
  | 'periodType'
  | 'latestPurchaseDateMillis'
  | 'expirationDateMillis'
  | 'productIdentifier'
  | 'willRenew'
  | 'store'
  | 'ownershipType'
>;

export function isWeekTrial(trial: TrialWindow): boolean {
  return Math.abs(trial.expiresAt - trial.startedAt - 7 * 86_400_000) <= 3_600_000;
}

let snapshot: TrialWindow | null | undefined;
let lastRequest = 0;
let expiry: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

export function isTrialWindowKnown(since = 0): boolean {
  return snapshot !== undefined && lastRequest >= since;
}

export function trialWindow(): TrialWindow | null {
  const now = Date.now();
  return snapshot != null && snapshot.startedAt <= now && now < snapshot.expiresAt ? snapshot : null;
}

export function subscribeTrialWindow(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useTrialWindow(): TrialWindow | null {
  return useSyncExternalStore(subscribeTrialWindow, trialWindow, () => null);
}

function scheduleExpiry(): void {
  clearTimeout(expiry);
  if (snapshot == null) return;
  expiry = setTimeout(
    () => {
      if (trialWindow() == null) publish(null);
      else scheduleExpiry();
    },
    Math.min(snapshot.expiresAt - Date.now(), 2 ** 31 - 1),
  );
}

function publish(next: TrialWindow | null): void {
  if (snapshot === next) return;
  if (
    snapshot != null &&
    next != null &&
    snapshot.startedAt === next.startedAt &&
    snapshot.expiresAt === next.expiresAt &&
    snapshot.willRenew === next.willRenew &&
    snapshot.productId === next.productId
  ) {
    return;
  }
  snapshot = next;
  scheduleExpiry();
  for (const listener of listeners) listener();
}

function running(held: TrialEntitlement | undefined, now: number): held is TrialEntitlement & { expirationDateMillis: number } {
  if (!held?.isActive || held.periodType?.toUpperCase() !== 'TRIAL') return false;
  const { latestPurchaseDateMillis: start, expirationDateMillis: end } = held;
  return Number.isFinite(start) && start > 0 && start <= now && end != null && Number.isFinite(end) && now < end;
}

export function trialWindowOf(held: TrialEntitlement | undefined, now: number): TrialWindow | null {
  if (!running(held, now)) return null;
  const { latestPurchaseDateMillis: startedAt, expirationDateMillis: expiresAt, productIdentifier: productId } = held;
  if (
    (held.store !== 'APP_STORE' && held.store !== 'MAC_APP_STORE' && held.store !== 'PLAY_STORE') ||
    held.ownershipType === 'FAMILY_SHARED' ||
    typeof held.willRenew !== 'boolean' ||
    !productId?.trim() ||
    isPassProduct(productId) ||
    LIFETIME_PRODUCT_IDS.includes(productId)
  ) {
    return null;
  }
  return { startedAt, expiresAt, productId, willRenew: held.willRenew };
}

export function noteStoreTrial(held: TrialEntitlement | undefined, requestDate: string): void {
  const requestedAt = Date.parse(requestDate);
  if (requestedAt < lastRequest) return;
  if (Number.isFinite(requestedAt)) lastRequest = requestedAt;
  const now = Date.now();
  if (!Number.isFinite(requestedAt) || !running(held, now)) {
    noteTrial(null);
    publish(null);
    return;
  }
  noteTrial(held.latestPurchaseDateMillis, held.expirationDateMillis);
  publish(trialWindowOf(held, now));
}
