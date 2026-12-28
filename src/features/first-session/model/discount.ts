import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import {
  CHANNEL_ID, Notifications, ensureNotificationChannel, notificationsAllowed, offerPushesAllowed, useOfferPushes,
} from '@/entities/notifications';
import {
  closesAt, discount, openDiscount, seen, sendAt, shouldNotify, take, updateDiscount, useDiscount, valid,
} from '@/entities/offer';
import { getPerson, stopHeld, usePerson } from '@/entities/programme';
import { purchases, requestProgrammeScreen, useEntitled } from '@/entities/purchase';
import { track } from '@/shared/lib/analytics';
import { getLanguage, translatorFor, type Language } from '@/shared/lib/i18n';

const ID = 'programme-discount';

export function deadlineText(at: number, now: number, language: Language) {
  const time = new Intl.DateTimeFormat(language, { hour: 'numeric', minute: '2-digit' }).format(at);
  const t = translatorFor(language);
  const day = new Date(at).toDateString();
  if (day === new Date(now).toDateString()) return t('sell.today', { time });
  if (day === new Date(new Date(now).setHours(24, 0, 0, 0)).toDateString()) return t('sell.tomorrow', { time });
  return new Intl.DateTimeFormat(language, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(at);
}

export function useOfferClock(deadline?: number) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const midnight = new Date(now).setHours(24, 0, 0, 0);
    const next = deadline && deadline > now ? Math.min(midnight, deadline) : midnight;
    const timer = setTimeout(tick, Math.max(1, next - Date.now() + 1));
    const sub = AppState.addEventListener('change', tick);
    return () => {
      clearTimeout(timer);
      sub.remove();
    };
  }, [now, deadline]);
  return now;
}

let pending = Promise.resolve();

function syncNotification() {
  pending = pending.then(async () => {
    const state = discount();
    const person = getPerson();
    if (!person) return;
    const maySend = () => shouldNotify(discount(), {
      consent: offerPushesAllowed(), eligible: !!state.price && !!state.full, held: stopHeld(getPerson()),
      paid: purchases.entitled(), viewed: seen('pay'),
    });
    if (state.sent && state.scheduled == null && state.deadline) updateDiscount(state);
    if (!maySend() || AppState.currentState === 'active') {
      if (state.scheduled != null || state.deadline != null || state.quiet || purchases.entitled() || stopHeld(person)) {
        await Notifications.cancelScheduledNotificationAsync(ID);
        if (state.scheduled != null) updateDiscount({ scheduled: undefined });
      }
      if (state.quiet || purchases.entitled() || !offerPushesAllowed() || stopHeld(person)) {
        await Notifications.dismissNotificationAsync(ID);
      }
      return;
    }
    if (AppState.currentState !== 'background' || state.scheduled != null || !state.price || !state.full) return;
    if (!(await notificationsAllowed())) {
      if (state.asked && maySend()) openDiscount();
      return;
    }
    await ensureNotificationChannel();
    if (!maySend() || AppState.currentState !== 'background') return;
    const scheduled = sendAt(Date.now());
    const language = getLanguage();
    const t = translatorFor(language);
    const deadline = deadlineText(closesAt(scheduled), scheduled, language);
    const price = state.price;
    const name = person.name.trim();
    await Notifications.scheduleNotificationAsync({
      identifier: ID,
      content: {
        title: name ? t('sell.named', { name, price }) : t('sell.discount', { price }),
        body: t(state.asked ? 'sell.requested' : 'sell.opted', { deadline, price: state.full }),
        data: { kind: ID, scheduled }, sound: 'default',
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(scheduled), channelId: CHANNEL_ID },
    });
    updateDiscount({ scheduled });
    track('discount_notification_scheduled');
  }).catch(() => undefined);
}

export function useProgrammeNotifications() {
  const person = usePerson();
  const paid = useEntitled();
  const allowed = useOfferPushes();
  const { price, quiet, deadline } = useDiscount();
  useEffect(() => {
    if (!person) return;
    syncNotification();
    const app = AppState.addEventListener('change', syncNotification);
    return () => app.remove();
  }, [person, paid, allowed, price, quiet, deadline]);
  useEffect(() => {
    if (!person) return;
    const open = (response: Notifications.NotificationResponse | null) => {
      const data = response?.notification.request.content.data;
      if (data?.kind !== ID || !offerPushesAllowed() || stopHeld(getPerson()) || purchases.entitled()) return;
      const state = discount();
      if (!state.sent || !valid(state, Date.now()) || !take('tap')) return;
      track('discount_notification_opened');
      requestProgrammeScreen('push');
    };
    void Notifications.getLastNotificationResponseAsync().then(open).catch(() => undefined);
    const sub = Notifications.addNotificationResponseReceivedListener(open);
    return () => sub.remove();
  }, [person]);
}
