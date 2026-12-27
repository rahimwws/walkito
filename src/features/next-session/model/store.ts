import { useSyncExternalStore } from 'react';

import { sessions } from '@/entities/program';
import { kv } from '@/shared/lib/storage';

import { askAfter, readTimetable, type Timetable } from './timetable';

const KEY = 'notifications/next-session';
const ASK = 'notifications/next-ask';
const PENDING = 'notifications/next-ask-pending';
const listeners = new Set<() => void>();

export function prepareNextAsk() {
  const due = askAfter(sessions(), kv.getNumber(ASK));
  if (due) kv.set(PENDING, due);
}

export function nextAsk(): 1 | 3 | null {
  const due = kv.getNumber(PENDING);
  if (timetable() || (due !== 1 && due !== 3)) return null;
  return due;
}

export function noteAsk(count: 1 | 3) {
  kv.set(ASK, count);
  kv.remove(PENDING);
}

export function timetable() {
  return readTimetable(kv.getString(KEY));
}

export function saveTimetable(value: Timetable | null) {
  if (value == null) kv.remove(KEY);
  else kv.set(KEY, JSON.stringify(value));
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
