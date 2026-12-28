import { useSyncExternalStore } from 'react';

import { kv } from '@/shared/lib/storage';

import { activate, reconcile, type Discount } from './selling';

const KEY = 'offer/programme';
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};

function snapshot() {
  return kv.getString(KEY) ?? '{}';
}

export function discount(): Discount {
  return reconcile(JSON.parse(snapshot()), Date.now());
}

export function updateDiscount(fields: Discount) {
  const state = { ...discount(), ...fields };
  kv.set(KEY, JSON.stringify(state));
  for (const listener of listeners) listener();
  return state;
}

export function openDiscount() {
  return updateDiscount(activate(discount(), Date.now()));
}

export function useDiscount(): Discount {
  return reconcile(JSON.parse(useSyncExternalStore(subscribe, snapshot)), Date.now());
}

type Milestone = 'intro' | 'pay' | 'sheet' | 'keep' | 'early' | 'done' | 'tap';

export function seen(step: Milestone) {
  return kv.getBoolean(`offer/programme/${step}`) === true;
}

export function take(step: Milestone) {
  if (seen(step)) return false;
  kv.set(`offer/programme/${step}`, true);
  return true;
}

export function oweCompletion(owed: boolean) {
  kv.set('offer/programme/pending', owed);
}

export function completionOwed() {
  return kv.getBoolean('offer/programme/pending') === true && !seen('done');
}
