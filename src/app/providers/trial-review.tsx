import { router, usePathname } from 'expo-router';
import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from 'react';
import { AppState } from 'react-native';

import { Notifications, notificationTimeMs, TRIAL_ENDING_KIND } from '@/entities/notifications';
import {
  isTrialWindowKnown,
  isWeekTrial,
  purchases,
  trialDayOf,
  trialWindow,
  useTrialWindow,
  useWelcomeOwed,
  type TrialWindow,
} from '@/entities/purchase';
import { useDayOneOpen, useDayOneStartRequested } from '@/entities/session';
import { renewalAlertEnabled } from '@/features/renewal-alert';
import { usePlanOver, useProgramRequest } from '@/shared/lib/program';
import { kv } from '@/shared/lib/storage';
import { useSplashRevealed } from '@/shared/ui/splash';

import { matchesReview, trialReviewRoute, type ReviewVisit } from './trial-review-route';

const LAST_RESPONSE = 'trial-review/last-response';
const SHOWN = 'trial-review/shown-for';
const SETTLE_MS = 700;
const MAX_CONFIRMATION_AGE = 5 * 60_000;

let homeAvailable = false;
const listeners = new Set<() => void>();

function setHomeAvailable(next: boolean): void {
  if (homeAvailable === next) return;
  homeAvailable = next;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useTrialReviewHomeGuard(): void {
  const over = usePlanOver();
  const request = useProgramRequest();
  useLayoutEffect(() => {
    if (over || request != null) return;
    setHomeAvailable(true);
    return () => setHomeAvailable(false);
  }, [over, request]);
}

function useReviewVisit(): ReviewVisit | null {
  const [visit, setVisit] = useState<ReviewVisit | null>(null);
  useEffect(() => {
    const route = trialReviewRoute(kv.getString(LAST_RESPONSE));
    const remember = (response: Notifications.NotificationResponse | null) => {
      const note = response?.notification;
      if (!note?.request) return false;
      const deliveredAt = Math.round(notificationTimeMs(note.date));
      const key = `${note.request.identifier}:${deliveredAt}`;
      const trial = note.request.content.data?.kind === TRIAL_ENDING_KIND;
      if (!route.receive({ key, trial, deliveredAt })) return false;
      kv.set(LAST_RESPONSE, key);
      return true;
    };
    const foreground = () => {
      let last: Notifications.NotificationResponse | null;
      try {
        last = Notifications.getLastNotificationResponse();
      } catch {
        last = null;
      }
      remember(last);
      setVisit(route.foreground(Date.now()));
    };
    const taps = Notifications.addNotificationResponseReceivedListener((response) => {
      if (remember(response) && AppState.currentState === 'active') setVisit(route.foreground(Date.now()));
    });
    const app = AppState.addEventListener('change', (state) => {
      if (state === 'active') foreground();
      else {
        if (state === 'background') route.background();
        setVisit(null);
      }
    });
    if (AppState.currentState === 'active') foreground();
    return () => {
      taps.remove();
      app.remove();
    };
  }, []);
  return visit;
}

function due(trial: TrialWindow, visit: ReviewVisit): boolean {
  const now = Date.now();
  return (
    AppState.currentState === 'active' &&
    homeAvailable &&
    renewalAlertEnabled() &&
    trialWindow() === trial &&
    trial.willRenew &&
    isWeekTrial(trial) &&
    kv.getNumber(SHOWN) !== trial.startedAt &&
    trialDayOf(trial.startedAt, visit.openedAt) === 6 &&
    trialDayOf(trial.startedAt, now) === 6 &&
    (visit.deliveredAt == null || (visit.deliveredAt >= trial.startedAt && visit.deliveredAt <= now))
  );
}

export function useTrialReviewPresenter(tabsReachable: boolean): void {
  const pathname = usePathname();
  const clear = useSyncExternalStore(
    subscribe,
    () => homeAvailable,
    () => false,
  );
  const revealed = useSplashRevealed();
  const starting = useDayOneStartRequested();
  const running = useDayOneOpen();
  const welcome = useWelcomeOwed();
  const trial = useTrialWindow();
  const visit = useReviewVisit();
  const ready = tabsReachable && clear && revealed && pathname === '/' && !starting && !running && !welcome;

  useLayoutEffect(() => {
    if (!ready || trial == null || visit == null || !due(trial, visit)) return;
    let live = true;
    const timer = setTimeout(async () => {
      if (!live || !due(trial, visit)) return;
      const held = await purchases.subscription(true).catch(() => null);
      if (!live || !due(trial, visit) || !matchesReview(trial, held)) return;
      if (!isTrialWindowKnown(Date.now() - MAX_CONFIRMATION_AGE)) return;
      kv.set(SHOWN, trial.startedAt);
      router.push('/trial-review');
    }, SETTLE_MS);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [ready, trial, visit]);
}
