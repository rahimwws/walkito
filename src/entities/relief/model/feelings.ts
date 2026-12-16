import { useSyncExternalStore } from 'react';

import { track } from '@/shared/lib/analytics';
import { kv } from '@/shared/lib/storage';

/**
 * "How does your foot feel now?" after a session: worse, the same or better.
 * Kept on the phone for the Progress chart. Health data: the answer itself is
 * never sent to analytics, only that one was given.
 */
export type Feeling = 'worse' | 'same' | 'better';

export type FeelingEntry = { readonly date: string; readonly at: number; readonly feeling: Feeling; readonly exercises?: readonly string[] };

const KEY = 'relief/feelings';
const listeners = new Set<() => void>();
let cache: readonly FeelingEntry[] | null = null;

function read(): readonly FeelingEntry[] {
  if (cache != null && (!cache.length || kv.contains(KEY))) return cache;
  const raw = kv.getString(KEY);
  try {
    const parsed: unknown = raw == null ? [] : JSON.parse(raw);
    cache = Array.isArray(parsed)
      ? parsed.filter(
          (entry): entry is FeelingEntry =>
            entry != null && typeof entry.date === 'string' && typeof entry.at === 'number' && ['worse', 'same', 'better'].includes(entry.feeling),
        )
      : [];
  } catch {
    cache = [];
  }
  return cache;
}

export function feelings(): readonly FeelingEntry[] {
  return read();
}

/** One answer per session: a second tap on the same screen replaces the first. */
export function rateRelief(feeling: Feeling, date: string, startedAt: number, exercises: readonly string[]): void {
  const previous = read();
  const others = previous.filter((entry) => entry.at !== startedAt);
  const next = [...others, { date, at: startedAt, feeling, exercises }].slice(-400);
  cache = next;
  kv.set(KEY, JSON.stringify(next));
  if (others.length === previous.length) track('relief_rated');
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useFeelings(): readonly FeelingEntry[] {
  return useSyncExternalStore(subscribe, read, read);
}

/** The last answer for each day, oldest first. */
export function dailyFeelings(entries: readonly FeelingEntry[]): { date: string; feeling: Feeling }[] {
  const byDay = new Map<string, FeelingEntry>();
  for (const entry of [...entries].sort((a, b) => a.at - b.at)) byDay.set(entry.date, entry);
  return [...byDay.values()].map(({ date, feeling }) => ({ date, feeling }));
}
