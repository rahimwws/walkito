import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import {
  Notifications,
  PLAN_KIND,
  firstStepDueAt,
  firstStepDueNow,
  isFirstStepTap,
  markFirstStepHandled,
  notificationTimeMs,
} from '@/entities/notifications';
import { accessLapsed, closePlans, openFreeMorning, purchases, startBrowsingLapsed } from '@/entities/purchase';
import { kv } from '@/shared/lib/storage';
import { useSplashRevealed } from '@/shared/ui/splash';

import { answersMorning, morningRoute } from './morning-route';

const LAST_TAP = 'first-step/last-response';

export function useFirstStep(onboarded: boolean, tabsReachable: boolean): void {
  const [route] = useState(() => morningRoute(kv.getString(LAST_TAP)));
  const revealed = useSplashRevealed();
  const reachable = onboarded && tabsReachable && revealed;

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const flush = (allowAppOpen: boolean) => {
      const now = Date.now();
      const active = AppState.currentState === 'active';
      if (active && onboarded && revealed && route.wantsMorning() && !purchases.entitled()) {
        closePlans();
        if (!tabsReachable) {
          if (accessLapsed()) startBrowsingLapsed();
          else openFreeMorning();
        }
      }
      const due = active && reachable && firstStepDueNow(now);
      const next = route.take(active, reachable, allowAppOpen && due);
      if (next == null) return;
      if (next.tap != null) kv.set(LAST_TAP, next.tap.key);
      if (!next.open) return;
      router.navigate({ pathname: '/', params: { morningScore: '1' } });
      if (due || answersMorning(firstStepDueAt(), next.tap?.deliveredAt, now)) markFirstStepHandled();
    };

    const receive = (response: Notifications.NotificationResponse) => {
      const { request, date } = response.notification;
      const data = request.content.data;
      const deliveredAt = Math.round(notificationTimeMs(date));
      route.receive({
        key: `${request.identifier}:${deliveredAt}`,
        morning: isFirstStepTap(response) || (data?.kind === PLAN_KIND && (
          data.open === 'morning-score' || (data.notification === 'trial' && data.reason === 'score')
        )),
        deliveredAt,
      });
      flush(false);
    };

    const foreground = () => {
      clearTimeout(timer);
      let last: Notifications.NotificationResponse | null;
      try {
        last = Notifications.getLastNotificationResponse();
      } catch {
        last = null;
      }
      if (last != null) receive(last);
      else flush(false);
      if (reachable && firstStepDueNow()) timer = setTimeout(() => flush(true), 400);
    };
    const tapped = Notifications.addNotificationResponseReceivedListener(receive);
    const app = AppState.addEventListener('change', (next) => {
      if (next === 'active') foreground();
      else {
        clearTimeout(timer);
        if (next === 'background') route.background();
      }
    });
    if (AppState.currentState === 'active') foreground();
    return () => {
      clearTimeout(timer);
      tapped.remove();
      app.remove();
    };
  }, [onboarded, reachable, revealed, route, tabsReachable]);
}
