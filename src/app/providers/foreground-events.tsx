import { useEffect } from 'react';
import { AppState, Linking } from 'react-native';

import { Notifications, foregroundSource, notificationTimeMs } from '@/entities/notifications';
import { trialDay } from '@/entities/purchase';
import { track } from '@/shared/lib/analytics';
import { kv } from '@/shared/lib/storage';

/** The last trial day `trial_day_opened` was sent for. */
const TRIAL_DAY_KEY = 'analytics/trial-day-opened';

const SETTLE_MS = 700;

/** The first time the app is in front in this run of the process. */
let cold = true;

/**
 * `app_foregrounded { source, cold }` once for every time the app comes to the
 * front, and `trial_day_opened { trial_day }` once for each day of a running
 * free trial.
 *
 * Counted only for a coming forward somebody can see: a launch iOS made in the
 * background (HealthKit, the on-feet task) is not one until the app is
 * brought forward, and the analytics client holds everything until then
 * anyway (`held.ts`). `inactive` to `active` (the control centre pulled down
 * and put away) is not a return either: only from `background`.
 */
export function useForegroundEvents(): void {
  useEffect(() => {
    let tapAt: number | null = null;
    let link: { at: number; url: string } | null = null;
    let previous = AppState.currentState;
    let alive = true;

    // A tap that launched the app is already there when this mounts.
    try {
      const last = Notifications.getLastNotificationResponse();
      if (last != null && Date.now() - notificationTimeMs(last.notification.date) < 60_000) tapAt = Date.now();
    } catch {
      // A binary whose notification module cannot answer at once.
    }
    void Linking.getInitialURL().then((url) => {
      if (alive && url != null) link = { at: Date.now(), url };
    });
    const taps = Notifications.addNotificationResponseReceivedListener(() => {
      tapAt = Date.now();
    });
    const links = Linking.addEventListener('url', ({ url }) => {
      link = { at: Date.now(), url };
    });

    const cameForward = () => {
      const at = Date.now();
      const firstInProcess = cold;
      cold = false;
      setTimeout(() => {
        if (!alive) return;
        track('app_foregrounded', { source: foregroundSource(at, tapAt, link), cold: firstInProcess });
        const day = trialDay();
        if (day != null && kv.getNumber(TRIAL_DAY_KEY) !== day) {
          kv.set(TRIAL_DAY_KEY, day);
          track('trial_day_opened', { trial_day: day });
        }
      }, SETTLE_MS);
    };

    if (previous !== 'background') cameForward();
    const app = AppState.addEventListener('change', (next) => {
      if (next === 'active' && previous === 'background') cameForward();
      previous = next;
    });

    return () => {
      alive = false;
      app.remove();
      taps.remove();
      links.remove();
    };
  }, []);
}
