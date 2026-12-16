import { useEffect } from 'react';
import { AppState, Linking } from 'react-native';

import { foregroundSource } from '@/entities/notifications';
import { trialDay } from '@/entities/purchase';
import { track } from '@/shared/lib/analytics';
import { kv } from '@/shared/lib/storage';

import { useNotificationOpens } from './notification-opens';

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
  const tapAt = useNotificationOpens();
  useEffect(() => {
    let link: { at: number; url: string } | null = null;
    let away = AppState.currentState === 'background';
    let alive = true;

    void Linking.getInitialURL().then((url) => {
      if (alive && url != null) link = { at: Date.now(), url };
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
        track('app_foregrounded', { source: foregroundSource(at, tapAt.current, link), cold: firstInProcess });
        const day = trialDay();
        if (day != null && kv.getNumber(TRIAL_DAY_KEY) !== day) {
          kv.set(TRIAL_DAY_KEY, day);
          track('trial_day_opened', { trial_day: day });
        }
      }, SETTLE_MS);
    };

    if (!away) cameForward();
    const app = AppState.addEventListener('change', (next) => {
      if (next === 'background') away = true;
      if (next === 'active' && away) {
        away = false;
        cameForward();
      }
    });

    return () => {
      alive = false;
      app.remove();
      links.remove();
    };
  }, [tapAt]);
}
