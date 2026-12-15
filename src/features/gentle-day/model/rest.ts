import { useSyncExternalStore } from 'react';

import { kv } from '@/shared/lib/storage';

const KEY = 'gentle-care/rest-on';
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function restDay(): string | undefined {
  return kv.getString(KEY);
}

export function chooseRest(date: string): void {
  if (restDay() === date) return;
  kv.set(KEY, date);
  for (const listener of listeners) listener();
}

export function useRestOn(date: string): boolean {
  return useSyncExternalStore(subscribe, restDay, restDay) === date;
}
