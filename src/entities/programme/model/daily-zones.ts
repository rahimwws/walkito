import { useEffect, useState, useSyncExternalStore } from 'react';

import { PAIN_ZONES, type LegZone } from '@/entities/leg-zone/relief';
import { kv } from '@/shared/lib/storage';

import { atDay, dayNumber } from './calendar';
import type { Person, Programme, SessionId } from './types';

const key = 'programme/daily-zones';
const snapshot = () => kv.getString(key);
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function saveDailyZones(zones: readonly LegZone[], at = Date.now()) {
  if (!zones.length) return;
  const history = markedDays(at).filter(day => dayNumber(day.at) !== dayNumber(at));
  kv.set(key, JSON.stringify({ at, zones, history }));
  for (const listener of listeners) listener();
}

type MarkedDay = { at: number; zones: LegZone[] };

export function markedDays(now: number, raw = snapshot()): MarkedDay[] {
  if (!raw) return [];
  try {
    const latest = JSON.parse(raw);
    const days = new Map<number, MarkedDay>();
    for (const entry of [latest, ...(latest.history ?? [])]) {
      if (!Number.isFinite(entry?.at) || !Array.isArray(entry.zones)) continue;
      const age = dayNumber(now) - dayNumber(entry.at);
      if (age < 0 || age >= 14 || days.has(age)) continue;
      const zones = entry.zones.filter((zone: LegZone) => PAIN_ZONES.includes(zone));
      if (zones.length) days.set(age, { at: entry.at, zones: [...new Set<LegZone>(zones)] });
    }
    return [...days.values()];
  } catch {
    return [];
  }
}

export function dailyZones(now: number, todayOnly = false, raw = snapshot()): LegZone[] {
  if (!raw) return [];
  try {
    const { at, zones } = JSON.parse(raw);
    const age = dayNumber(now) - dayNumber(at);
    if (Array.isArray(zones) && (age === 0 || (!todayOnly && age === 1))) {
      return zones.filter((zone): zone is LegZone => PAIN_ZONES.includes(zone));
    }
  } catch {}
  return [];
}

export function useDailyZones(todayOnly = false) {
  const raw = useSyncExternalStore(subscribe, snapshot);
  const now = Date.now();
  const marks = dailyZones(now, todayOnly, raw);
  const [, tick] = useState(0);
  const midnight = raw ? atDay(now, 1) : null;
  useEffect(() => {
    if (!midnight || !raw || raw !== snapshot()) return;
    const [latest, ...history] = markedDays(Date.now(), raw);
    const trimmed = latest && JSON.stringify({ ...latest, history });
    if (trimmed !== raw) {
      if (trimmed) kv.set(key, trimmed);
      else kv.remove(key);
      for (const listener of listeners) listener();
    }
    if (!latest) return;
    const timer = setTimeout(() => tick(n => n + 1), midnight - Date.now());
    return () => clearTimeout(timer);
  }, [midnight, raw]);
  return marks;
}

export function hasNewPlaces(person: Person, marks: readonly LegZone[]) {
  return marks.some(zone => !person.where.includes(zone));
}

export function sessionTiles({ tiles }: Programme, marks: readonly LegZone[]): readonly SessionId[] {
  return marks.length ? ['aching', ...tiles.filter(id => id !== 'aching')] : tiles;
}
