import { useMemo, useSyncExternalStore } from 'react';

import { kv } from '@/shared/lib/storage';

import { getIntake } from './intake';
import { goalsInOrder, kindFrom, type PlanKind } from './story';

/**
 * What the onboarding's story leaves for the paywall: the kind of plan, her
 * goals, and whether she did the first move. On the phone only, never sent:
 * the goals are hers, in her words.
 */
export type Story = {
  kind: PlanKind;
  goals: string[];
  /** She did the first move in the onboarding (Day 1, filed as done). */
  moved: boolean;
};

const KEY = 'onboarding/story';
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function snapshot() {
  return kv.getString(KEY);
}

export function saveStory(story: Story): void {
  kv.set(KEY, JSON.stringify(story));
  for (const listener of listeners) listener();
}

function decode(raw: string | undefined): Story | null {
  if (raw == null) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<Story>;
    if (parsed.kind !== 'desk' && parsed.kind !== 'runner' && parsed.kind !== 'feet') return null;
    return {
      kind: parsed.kind,
      goals: Array.isArray(parsed.goals) ? parsed.goals.filter((g): g is string => typeof g === 'string') : [],
      moved: parsed.moved === true,
    };
  } catch {
    return null;
  }
}

export function storyOf(): Story | null {
  return decode(snapshot());
}

export function useStory(): Story | null {
  const raw = useSyncExternalStore(subscribe, snapshot, snapshot);
  return useMemo(() => decode(raw), [raw]);
}

export function toggleStoryGoal(goal: string): void {
  const story = storyOf();
  const chosen = story?.goals ?? [];
  const goals = chosen.includes(goal) ? chosen.filter((value) => value !== goal) : [...chosen, goal];
  if (goalsInOrder(goals).length === 0) return;
  saveStory({
    kind: story?.kind ?? kindFrom(getIntake()?.role ?? null, null),
    moved: story?.moved ?? false,
    goals,
  });
}

export function clearStory(): void {
  kv.remove(KEY);
  for (const listener of listeners) listener();
}
