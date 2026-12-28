import { useSyncExternalStore } from 'react';

import { kv } from '@/shared/lib/storage';

export type Reminder = 'morning' | 'plan' | 'renewal';

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function reminderEnabled(kind: Reminder): boolean {
  const explicit = kv.getBoolean(`notifications/${kind}`);
  if (explicit != null) return explicit;
  return kind !== 'renewal' || !kv.contains('programme/person') || reminderEnabled('plan');
}

export function saveReminderPreference(kind: Reminder, enabled: boolean): void {
  kv.set(`notifications/${kind}`, enabled);
  for (const listener of listeners) listener();
}

export function useReminderEnabled(kind: Reminder): boolean {
  const snapshot = () => reminderEnabled(kind);
  return useSyncExternalStore(subscribe, snapshot, snapshot);
}
