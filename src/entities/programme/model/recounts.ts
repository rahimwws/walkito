import { useMemo, useSyncExternalStore } from 'react';

import { kv } from '@/shared/lib/storage';

import { dayNumber } from './calendar';
import { getPerson, programmeStart } from './store';

type Count = { at: number; value: number };
export type Recounts = {
  counts: readonly Count[];
  laterAt?: number;
  hurtAt?: number;
  restoredAt?: number;
  strengthHurtAt?: number;
  sampleHurtAt?: number;
};

const key = 'programme/recounts';
const snapshot = () => kv.getString(key);
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function read(raw?: string): Recounts {
  if (raw) {
    try {
      const data = JSON.parse(raw);
      if (Array.isArray(data?.counts) && data.counts.every((c: Count) =>
        Number.isFinite(c?.at) && Number.isInteger(c.value) && c.value >= 0 && c.value <= 999)) return data;
    } catch {}
  }
  return { counts: [] };
}

export function useRecounts() {
  const raw = useSyncExternalStore(subscribe, snapshot, snapshot);
  return useMemo(() => read(raw), [raw]);
}

export function recounts() {
  return read(snapshot());
}

export function recordRecount(answer: number | 'later' | 'hurt' | 'strengthHurt' | 'sampleHurt', at = Date.now(), restoring = false) {
  const data = recounts();
  if (typeof answer === 'number') {
    if (!Number.isInteger(answer) || answer < 0 || answer > 999) return;
    const baseline = !data.counts.length ? getPerson()?.raises : null;
    if (baseline != null) data.counts = [{ value: baseline, at: programmeStart() }];
    data.counts = [...data.counts, { value: answer, at }];
    if (restoring) data.restoredAt = at;
    delete data.laterAt;
  } else if (answer === 'later') data.laterAt = at;
  else if (answer === 'hurt') data.hurtAt = at;
  else if (answer === 'sampleHurt') data.sampleHurtAt = at;
  else data.strengthHurtAt = at;
  kv.set(key, JSON.stringify(data));
  for (const listener of listeners) listener();
}

export function soreAfterRecount(now: number, { hurtAt }: Recounts = recounts()) {
  return hurtAt != null && dayNumber(now) - dayNumber(hurtAt) < 2;
}
