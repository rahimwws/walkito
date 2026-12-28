import { useMemo, useSyncExternalStore } from 'react';
import { urgentStop } from '@/entities/relief/safety';
import { kv } from '@/shared/lib/storage';
import { programmeFor } from './programme';
import type { Person } from './types';

const key = 'programme/person';
const listeners = new Set<() => void>();
const snapshot = () => kv.getString(key);

function parse(raw?: string): Person | null {
  if (!raw) return null;
  try {
    const person = JSON.parse(raw);
    return person?.v === 4 && Array.isArray(person.where) && Array.isArray(person.safety) ? person : null;
  } catch {
    return null;
  }
}

export function savePerson(person: Person) {
  if (!getPerson()) kv.set('programme/start', Date.now());
  kv.set(key, JSON.stringify(person));
  for (const listener of listeners) listener();
}

export function programmeStart() {
  return kv.getNumber('programme/start') ?? Date.now();
}

export function programmeHistoryStart() {
  return getPerson() ? programmeStart() : 0;
}

export function subscribePerson(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function getPerson() {
  return parse(snapshot());
}

export function usePerson() {
  const raw = useSyncExternalStore(subscribePerson, snapshot, snapshot);
  return useMemo(() => parse(raw), [raw]);
}

export function getProgramme() {
  const person = getPerson();
  return person && programmeFor(person);
}

export function useProgramme() {
  const person = usePerson();
  return useMemo(() => person && programmeFor(person), [person]);
}

export function stopHeld(person: Person | null) {
  return urgentStop(person);
}

export function doctorCleared() {
  const p = getPerson();
  if (p && stopHeld(p)) savePerson({ ...p, doctorChecked: true });
}

const warnings = new Set<() => void>();

export function requestDoctorWarning() {
  for (const show of warnings) show();
}

export function subscribeDoctorWarning(show: () => void) {
  warnings.add(show);
  return () => { warnings.delete(show); };
}
