import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import {
  Notifications,
  firstStepDueAt,
  firstStepDueNow,
  markFirstStepHandled,
  notificationTimeMs,
  reminderTarget,
} from '@/entities/notifications';
import { playableMove, sessions, todayKey } from '@/entities/program';
import { requestDoctorWarning, sessionName, stopHeld } from '@/entities/programme';
import { accessLapsed, askForPlans, closePlans, freeAvailable, openFreeMorning, purchases, requestFreeSession, startBrowsingLapsed } from '@/entities/purchase';
import { playerOpen } from '@/entities/session';
import { currentProgramme, currentSession, isMoment, sessionTarget } from '@/features/next-session';
import { getLanguage } from '@/shared/lib/i18n';
import { kv } from '@/shared/lib/storage';
import { useSplashRevealed } from '@/shared/ui/splash';

import { answersMorning, morningRoute } from './morning-route';
import { onWidgetIntent } from './widget-intent';

const LAST_TAP = 'first-step/last-response';

export function useReminderTaps(onboarded: boolean, tabsReachable: boolean): void {
  const [route] = useState(() => morningRoute(kv.getString(LAST_TAP), 'home'));
  const revealed = useSplashRevealed();
  const reachable = onboarded && tabsReachable && revealed;

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const flush = (allowAppOpen: boolean) => {
      const now = Date.now();
      const active = AppState.currentState === 'active';
      const running = playerOpen();
      const programme = currentProgramme();
      if (!programme && !running && active && onboarded && revealed && (route.wantsMorning() || route.wantsSession()) && !purchases.entitled()) {
        closePlans();
        if (!tabsReachable) {
          if (accessLapsed()) startBrowsingLapsed();
          else openFreeMorning();
        }
      }
      const due = !programme && active && reachable && firstStepDueNow(now);
      const next = route.take(active, reachable, allowAppOpen && due, running);
      if (next == null) return;
      if (next.tap?.key != null) kv.set(LAST_TAP, next.tap.key);
      if (!next.open) return;
      const raw = next.tap?.target;
      const personal = raw != null && typeof raw === 'object' && 'moment' in raw;
      if (programme && raw !== 'progress') {
        router.navigate('/');
        if (personal && raw.moment === 'p_tip') return;
        if (stopHeld(programme.person)) return requestDoctorWarning();
        const key = personal ? raw.moment : raw === 'first_steps_reminder' ? 'first_steps' : raw === 'hurts' ? 'aching' : raw;
        const id = programme.tiles.find(tile => tile === key) ?? currentSession(programme, now);
        if (!purchases.entitled()) {
          if (freeAvailable()) return requestFreeSession();
          return askForPlans('routine', { routine: id, title: sessionName(programme, id, getLanguage()) });
        }
        if (personal && sessions().some(s => s.date === todayKey(now) && s.routineId === id && s.exercises.every(e => e.status !== 'skipped'))) return;
        router.navigate({ pathname: '/relief/session', params: { how: id, reminder: '1' } });
        return;
      }
      const target = personal ? sessionTarget(raw.moment) : raw;
      if (!personal && (target == null || target === 'first_steps_reminder')) {
        if (due || answersMorning(firstStepDueAt(), next.tap?.deliveredAt, now)) markFirstStepHandled();
      }
      if (target == null) router.navigate('/');
      else if (typeof target === 'object') router.navigate({ pathname: '/move/[id]', params: { id: target.exerciseId } });
      else if (target === 'progress') router.navigate('/progress');
      else if (target === 'fine' || target === 'open' || target === 'hurts') {
        router.navigate({ pathname: '/', params: { checkin: target } });
      } else {
        router.navigate({ pathname: '/relief/session', params: { how: target, ...(personal ? { reminder: '1' } : {}) } });
      }
    };

    const widget = onWidgetIntent((target) => {
      route.receive({ key: null, target, morning: false, deliveredAt: Date.now() }, playerOpen());
      flush(false);
    });
    const receive = (response: Notifications.NotificationResponse) => {
      const { request, date } = response.notification;
      const programme = currentProgramme();
      const target = reminderTarget(request.content.data, playableMove, value => programme
        ? value === 'p_free' || value === 'p_tip' || programme.sessions.some(s => s.id === value)
        : isMoment(value));
      const deliveredAt = Math.round(notificationTimeMs(date));
      route.receive({
        key: `${request.identifier}:${deliveredAt}`,
        morning: target === 'first_steps_reminder',
        target,
        deliveredAt,
      }, playerOpen());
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
      widget();
      tapped.remove();
      app.remove();
    };
  }, [onboarded, reachable, revealed, route, tabsReachable]);
}
