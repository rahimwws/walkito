import { dayNumberFor, programState } from '@/entities/program';
import { track } from '@/shared/lib/analytics';
import { kv } from '@/shared/lib/storage';

/**
 * `reminder_scheduled`: which pushes the phone's calendar has been given, so
 * the funnel can say "laid" apart from "opened".
 *
 * The window is cancelled and laid again at every open, so the same push is
 * laid many times over; it is sent once, the first time it appears. What it
 * carries is the day it is for (counted from the first) and a name for its
 * reason, never anything about her body.
 */
const KEY = 'notify/announced';

export type LaidReminder = { dateKey: string; kind: string };

function known(): string[] {
  try {
    const parsed = JSON.parse(kv.getString(KEY) ?? '[]') as unknown;
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

/** Days after the first: 1 is the morning after Day 1. */
export function dayIndexOf(dateKey: string): number {
  return Math.max(0, dayNumberFor(programState(), dateKey) - 1);
}

/**
 * Sends one `reminder_scheduled` for each push in `laid` that was not laid
 * before, in one go. `scope` names the family the list is complete for, so
 * what another family laid is not forgotten.
 */
export function announceReminders(scope: string, laid: readonly LaidReminder[]): void {
  const now = laid.map((item) => `${scope}|${item.dateKey}|${item.kind}`);
  const before = new Set(known());
  const fresh = laid.filter((_, i) => !before.has(now[i]));
  const kept = [...before].filter((id) => !id.startsWith(`${scope}|`));
  kv.set(KEY, JSON.stringify([...kept, ...now]));
  for (const item of fresh) {
    track('reminder_scheduled', { day_index: dayIndexOf(item.dateKey), kind: item.kind });
  }
}
