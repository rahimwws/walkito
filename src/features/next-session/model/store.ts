import { useSyncExternalStore } from 'react';

import { sessions } from '@/entities/program';
import { kv } from '@/shared/lib/storage';

import { askAfter, readTimetable, type Timetable } from './timetable';

const KEY = 'notifications/next-session';
const ASK = 'notifications/next-ask';
const listeners = new Set<() => void>();

export function nextAsk() {
  return askAfter(sessions(), kv.getNumber(ASK));
}

export function noteAsk(count: 1 | 3) {
  kv.set(ASK, count);
}

export function timetable() {
  return readTimetable(kv.getString(KEY));
}

export function saveTimetable(value: Timetable | null) {
  if (value == null) kv.remove(KEY);
  else kv.set(KEY, JSON.stringify(value));
  kv.set(ASK, 3);
  for (const listener of listeners) listener();
}

export function useTimetable() {
  const raw = useSyncExternalStore(subscribe, () => kv.getString(KEY));
  return readTimetable(raw);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
