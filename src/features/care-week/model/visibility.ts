import { useSyncExternalStore } from 'react';

import { kv } from '@/shared/lib/storage';

const KEY = 'care-week/show-streak';
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function careStreakVisible(): boolean {
  return kv.getBoolean(KEY) !== false;
}

export function setCareStreakVisible(show: boolean): void {
  if (careStreakVisible() === show) return;
  kv.set(KEY, show);
  for (const listener of listeners) listener();
}

export function useCareStreakVisible(): boolean {
  return useSyncExternalStore(subscribe, careStreakVisible, careStreakVisible);
}
