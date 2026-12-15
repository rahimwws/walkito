type Tap = { key: string; morning: boolean; deliveredAt: number };

export function morningRoute(lastTap: string | undefined) {
  let pending: Tap | null = null;
  let appOpen = true;
  let openedByFallback = false;

  return {
    receive(tap: Tap) {
      if (tap.key === lastTap || tap.key === pending?.key) return;
      pending = tap;
    },
    background() {
      appOpen = true;
      openedByFallback = false;
    },
    wantsMorning() {
      return pending?.morning === true;
    },
    take(active: boolean, reachable: boolean, due: boolean) {
      if (!active) return null;
      if (pending != null) {
        if (pending.morning && !reachable) return null;
        const tap = pending;
        lastTap = tap.key;
        pending = null;
        appOpen = false;
        return { tap, open: tap.morning && !openedByFallback };
      }
      if (!reachable || !appOpen || !due) return null;
      appOpen = false;
      openedByFallback = true;
      return { tap: null, open: true };
    },
  };
}

export function answersMorning(at: number | null, deliveredAt: number | undefined, now: number): boolean {
  return at != null && deliveredAt != null && at <= now && new Date(at).toDateString() === new Date(deliveredAt).toDateString();
}
