import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';

import { Notifications, notificationOpenOf } from '@/entities/notifications';
import { trialDay } from '@/entities/purchase';
import { track } from '@/shared/lib/analytics';
import { kv } from '@/shared/lib/storage';

import { tapQueue } from './notification-taps';

/** The last tap counted, as `<identifier>:<date>`: the response that opened the
 * app stays readable for as long as the process lives (on Android beyond it),
 * and a running app's listener can hear the same tap again. */
const LAST_KEY = 'notifications/last-opened';
const OBSERVED_KEY = 'notifications/observed';

export function useNotificationOpens() {
  const tapAt = useRef<number | null>(null);
  useEffect(() => {
    const queue = tapQueue<NonNullable<ReturnType<typeof notificationOpenOf>>>(kv.getString(LAST_KEY), (id, open) => {
      tapAt.current = Date.now();
      const day = trialDay();
      track('notification_opened', day == null ? open : { ...open, trial_day: day });
      kv.set(LAST_KEY, id);
    });
    const receive = (response: Notifications.NotificationResponse | null) => {
      const note = response?.notification;
      if (!note?.request) return;
      const open = notificationOpenOf(note.request.content.data);
      if (open != null) queue.receive(`${note.request.identifier}:${note.date ?? 0}`, open, AppState.currentState === 'background');
    };
    const readLast = () => {
      try {
        receive(Notifications.getLastNotificationResponse());
      } catch {
        return;
      }
    };
    const observed = (note: Notifications.Notification, via: 'foreground' | 'tray') => {
      if (AppState.currentState !== 'active') return;
      const open = notificationOpenOf(note.request.content.data);
      if (open == null || open.type === 'other') return;
      const id = `${note.request.identifier}:${note.date}`;
      const seen = kv.getString(OBSERVED_KEY)?.split('\n') ?? [];
      if (seen.includes(id)) return;
      track('notification_observed', { type: open.type, via });
      kv.set(OBSERVED_KEY, [...seen.slice(-63), id].join('\n'));
    };
    const tray = () => {
      if (AppState.currentState !== 'active') return;
      void Notifications.getPresentedNotificationsAsync()
        .then((notes) => notes.forEach((note) => observed(note, 'tray')))
        .catch(() => undefined);
    };
    const taps = Notifications.addNotificationResponseReceivedListener(receive);
    const delivered = Notifications.addNotificationReceivedListener((note) => observed(note, 'foreground'));
    const app = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return;
      readLast();
      queue.foreground();
      tray();
    });
    readLast();
    tray();
    return () => {
      taps.remove();
      delivered.remove();
      app.remove();
    };
  }, []);
  return tapAt;
}
