import { kv } from '@/shared/lib/storage';

import type { V3Answers } from './steps';

/**
 * The v3 onboarding as far as it has been answered, kept on the phone, so
 * leaving the app is never starting over.
 *
 * Under its own key: the classic flow keeps its place under
 * `onboarding/progress` and neither reads the other's, so nobody can come
 * back into the other flow's question. The step is kept by key, not by its
 * place in the table, so an update that adds or removes a step lands nobody
 * on a different question. Kept for two weeks, as the classic one is.
 */
const KEY = 'onboarding/v3/progress';
const KEEP_MS = 14 * 86_400_000;

export type V3SavedProgress = {
  /** The step on screen, by its key from `V3_STEPS`. */
  step: string;
  answers: V3Answers;
};

export function saveV3Progress(progress: V3SavedProgress, now: number = Date.now()): void {
  kv.set(KEY, JSON.stringify({ ...progress, at: now }));
}

/** What was kept, or null: nothing kept, too old, or not something this
 * version wrote. */
export function loadV3Progress(now: number = Date.now()): V3SavedProgress | null {
  const raw = kv.getString(KEY);
  if (raw == null) return null;
  try {
    const parsed = JSON.parse(raw) as { step?: unknown; answers?: unknown; at?: unknown };
    if (typeof parsed.at !== 'number' || now - parsed.at > KEEP_MS) return null;
    if (typeof parsed.step !== 'string' || parsed.answers == null || typeof parsed.answers !== 'object') return null;
    const answers: Record<string, string | string[]> = {};
    for (const [key, value] of Object.entries(parsed.answers)) {
      if (typeof value === 'string') answers[key] = value;
      else if (Array.isArray(value) && value.every((item) => typeof item === 'string')) answers[key] = value;
    }
    return { step: parsed.step, answers };
  } catch {
    return null;
  }
}

export function clearV3Progress(): void {
  kv.remove(KEY);
}
