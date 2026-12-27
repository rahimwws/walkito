import type { ReminderTarget } from '@/entities/notifications';
import type { WidgetIntent } from './widget-intent';

type Tap = { key: string | null; morning: boolean; deliveredAt: number; target?: ReminderTarget | WidgetIntent | null };

export function morningRoute(lastTap: string | undefined, fallback: 'session' | 'home' = 'session') {
  const seen = new Set([lastTap]);
  let pending: Tap | null = null;
  let appOpen = true;
  let openedByFallback = false;

  return {
    receive(tap: Tap, running = false) {
      if (tap.key != null) {
        if (seen.has(tap.key)) return;
        seen.add(tap.key);
      }
      pending = running ? { ...tap, morning: false, target: null } : tap;
    },
    background() {
      appOpen = true;
      openedByFallback = false;
    },
    wantsMorning() {
      return pending?.morning === true;
    },
    wantsSession() {
      const target = pending?.target;
      return target != null && typeof target === 'object' && 'moment' in target;
    },
    take(active: boolean, reachable: boolean, due: boolean, running = false) {
      if (!active) return null;
      if (pending != null) {
        const opens = pending.morning || pending.target != null;
        if (opens && !reachable && !running) return null;
        const tap = pending;
        pending = null;
        appOpen = false;
        return { tap, open: opens && !running && !(tap.morning && openedByFallback) };
      }
      if (!reachable || !appOpen || !due) return null;
      appOpen = false;
      openedByFallback = fallback === 'session';
      return { tap: null, open: !running };
    },
  };
}

export function answersMorning(at: number | null, deliveredAt: number | undefined, now: number): boolean {
  return at != null && deliveredAt != null && at <= now && new Date(at).toDateString() === new Date(deliveredAt).toDateString();
}
