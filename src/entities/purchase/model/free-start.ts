import { useSyncExternalStore } from 'react';

import { track, type AnalyticsEvents } from '@/shared/lib/analytics';
import { kv } from '@/shared/lib/storage';

const KEY = 'purchase/free-start';
const listeners = new Set<() => void>();

function state(date = new Date().toDateString()): 'pending' | 'quiet' | null {
  const stored = kv.getString(KEY);
  return stored === date ? 'pending' : stored === `${date}:quiet` ? 'quiet' : null;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function save(value: string) {
  kv.set(KEY, value);
  for (const listener of listeners) listener();
}

export function markFreeStart(): void {
  const date = new Date().toDateString();
  if (state(date) == null) save(date);
}

export function finishFreeStart(reason?: AnalyticsEvents['paywall_skip_reason']['reason']): boolean {
  const date = new Date().toDateString();
  if (state(date) !== 'pending') return false;
  save(`${date}:quiet`);
  if (reason != null) track('paywall_skip_reason', { reason });
  return true;
}

export function useFreeStart() {
  return useSyncExternalStore(subscribe, state, () => null);
}
