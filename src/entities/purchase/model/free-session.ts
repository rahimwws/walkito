import { useSyncExternalStore } from 'react';

import { kv } from '@/shared/lib/storage';

import { available, begin, fresh, gentler, movement, statusOf, type FreeRecord, type FreeSession } from './free-rules';

export type { FreeSession };
export { playerAllowed } from './free-rules';

const KEY = 'purchase/free-session';
const listeners = new Set<() => void>();

export function hasProgramme() {
  return kv.contains('programme/person');
}

function record(): FreeRecord {
  const raw = kv.getString(KEY);
  return raw ? JSON.parse(raw) : fresh;
}

function save(next: FreeRecord) {
  kv.set(KEY, JSON.stringify(next));
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function freeSession(): FreeSession {
  return statusOf(hasProgramme() ? record() : null);
}

export function freeAvailable() {
  return hasProgramme() && available(record(), Date.now());
}

export function useFreeAvailable() {
  return useSyncExternalStore(subscribeAvailability, freeAvailable);
}

function subscribeAvailability(listener: () => void) {
  const { AppState } = require('react-native') as typeof import('react-native');
  let timer: ReturnType<typeof setTimeout>;
  const update = () => {
    clearTimeout(timer);
    const at = record().seatedFrom;
    if (at && at > Date.now()) timer = setTimeout(update, at - Date.now() + 1);
    listener();
  };
  const app = AppState.addEventListener('change', update);
  const off = subscribe(update);
  update();
  return () => {
    clearTimeout(timer);
    off();
    app.remove();
  };
}

export function useFreeSession() {
  return useSyncExternalStore(subscribe, freeSession);
}

export function freeFinishedAt() {
  return record().finishedAt;
}

export function startSample() {
  if (!freeAvailable()) return false;
  save(begin(record(), Date.now()));
  return true;
}

export function sampleMove(index: number, total: number) {
  save(movement(record(), index, total, Date.now()));
}

export function offerSeated() {
  save(gentler(record(), Date.now()));
}

export function spendSample() {
  save({ ...record(), finishedAt: freeFinishedAt() ?? Date.now() });
}

type Request = 'free' | 'card' | 'push' | 'paid';
let request: Request | null = null;

export function requestProgrammeScreen(screen: Request | null) {
  request = screen;
  for (const listener of listeners) listener();
}

export function requestFreeSession() {
  requestProgrammeScreen('free');
}

export function useProgrammeRequest() {
  return useSyncExternalStore(subscribe, () => request);
}
