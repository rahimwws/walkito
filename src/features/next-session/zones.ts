import { useSyncExternalStore } from 'react';

import { PAIN_ZONES, type LegZone } from '@/entities/leg-zone/relief';
import { getIntake, useIntake } from '@/entities/profile';
import { getPerson, saveDailyZones, savePerson } from '@/entities/programme';
import { kv } from '@/shared/lib/storage';

const KEY = 'relief/last-zones';
export const HOW_KEY = 'relief/last-how';
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function snapshot() {
  return kv.getString(KEY);
}

/** The spots picked last time, so the map opens where it hurt. Health data: on the phone only. */
function lastZones(raw: string | undefined): LegZone[] | null {
  if (raw == null) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((zone): zone is LegZone => PAIN_ZONES.includes(zone)) : null;
  } catch {
    return null;
  }
}

export function saveProgrammeZones(zones: readonly LegZone[], returnCount?: number) {
  const person = getPerson();
  if (!person) return;
  savePerson({
    ...person, where: zones, side: zones.length ? person.side : null,
    ...(returnCount != null && { raises: returnCount, felt: person.felt === 'worse' ? null : person.felt }),
  });
}

export function saveZones(zones: readonly LegZone[], at = Date.now()): void {
  if (getPerson()) return saveDailyZones(zones, at);
  const value = JSON.stringify(zones);
  if (value === snapshot()) return;
  kv.remove(HOW_KEY);
  kv.set(KEY, value);
  for (const listener of listeners) listener();
}

export function currentZones(intake = getIntake(), raw = snapshot()): LegZone[] {
  return lastZones(raw) ?? (intake?.pain ?? []).filter((zone): zone is LegZone => (PAIN_ZONES as readonly string[]).includes(zone));
}

export function useZones(): LegZone[] {
  return currentZones(useIntake(), useSyncExternalStore(subscribe, snapshot));
}
