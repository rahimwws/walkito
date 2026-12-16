import { useSyncExternalStore } from 'react';

import { todayKey } from '@/entities/program';
import { kv } from '@/shared/lib/storage';

const KEY = 'home/week-offer-dismissed';

let dismissedOn: string | null = kv.getString(KEY) ?? null;
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The offer's close: it stays away for the rest of the day, and is back tomorrow only if there is still something to offer. */
export function dismissWeekOffer(): void {
  dismissedOn = todayKey();
  kv.set(KEY, dismissedOn);
  for (const listener of listeners) listener();
}

export function useWeekOfferDismissed(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => dismissedOn === todayKey(),
    () => false,
  );
}
