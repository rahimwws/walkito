import * as Notifications from 'expo-notifications';
import { useSyncExternalStore } from 'react';

import { toDateKey } from '@/entities/program';
import { kv } from '@/shared/lib/storage';

import { announceReminders } from './announce';
import { readDelivery } from './delivery-store';
import {
  FIRST_STEP_KIND,
  firstStepAllowed,
  firstStepAt,
  firstStepDueInApp,
  firstStepMessage,
  firstStepMinutes,
  firstStepOwed,
  firstStepRetimed,
} from './first-step';
import { CHANNEL_ID, ensureNotificationChannel, notificationsAllowed } from './notifications';
import { reminderEnabled } from './reminder-prefs';
import { wakeMinutes } from './wake';

/**
 * The first-step routine's morning, kept and laid (see `first-step.ts`).
 *
 * `first-step/at` is when it is due (written as the onboarding ends);
 * `first-step/handled` that the morning has been answered, by the tap or by
 * the first open that showed it, so neither comes twice.
 */
const AT_KEY = 'first-step/at';
const HANDLED_KEY = 'first-step/handled';
const PUSH_ID = 'first-step';

export function firstStepDueAt(): number | null {
  const at = kv.getNumber(AT_KEY);
  return at != null && Number.isFinite(at) ? at : null;
}

export function firstStepHandled(): boolean {
  return kv.getBoolean(HANDLED_KEY) === true;
}

export function markFirstStepHandled(): void {
  kv.set(HANDLED_KEY, true);
  void cancelFirstStep();
}

export function replaceFirstStep() {
  kv.remove(AT_KEY);
  kv.set(HANDLED_KEY, true);
  return cancelFirstStep();
}

export async function scheduleFirstStep(wakeMinutes: number, now: number = Date.now()): Promise<boolean> {
  return keepFirstStep(firstStepAt(now, wakeMinutes));
}

export function upcomingFirstStep(now: number = Date.now()): number | null {
  const at = firstStepDueAt();
  return at != null && at > now && !firstStepHandled() ? at : null;
}

export function setFirstStepTime(minutes: number, now: number = Date.now()): Promise<boolean> {
  const at = upcomingFirstStep(now);
  const sameDay = firstStepRetimed(at, false, minutes) ?? at;
  return keepFirstStep(sameDay != null && sameDay > now ? sameDay : firstStepAt(now, minutes));
}

let queue = Promise.resolve();

function serialize<T>(action: () => Promise<T>): Promise<T> {
  const result = queue.then(action);
  queue = result.then(() => undefined, () => undefined);
  return result;
}

function cancelPending(): Promise<void> {
  return Notifications.cancelScheduledNotificationAsync(PUSH_ID).catch(() => undefined);
}

export function cancelFirstStep(): Promise<void> {
  return serialize(cancelPending);
}

async function keepFirstStep(at: number): Promise<boolean> {
  kv.set(AT_KEY, at);
  kv.remove(HANDLED_KEY);
  return serialize(() => layFirstStep(at));
}

/** The time of day the first-step routine is due, for every label that names it. */
export function firstStepTimeOfDay(now: number = Date.now()): number {
  return firstStepMinutes(firstStepDueAt(), wakeMinutes(now));
}

async function layFirstStep(at: number, ifOwedAt?: number): Promise<boolean> {
  const dateKey = toDateKey(new Date(at));
  const stillWanted = () => reminderEnabled('morning') && !firstStepHandled() && at === firstStepDueAt();
  try {
    if (at !== firstStepDueAt()) return false;
    if (!stillWanted() || !firstStepAllowed(readDelivery(), dateKey, at) || !(await notificationsAllowed())) {
      await cancelPending();
      return false;
    }
    const message = firstStepMessage();
    const pending = await pendingRequest();
    if (!stillWanted()) return false;
    if (ifOwedAt != null && !firstStepOwed(ifOwedAt, at, false, false)) return pending != null;
    if (pending?.content.data?.at === at && pending.content.title === message.title && pending.content.body === message.body) {
      return true;
    }
    await ensureNotificationChannel();
    await cancelPending();
    if (!stillWanted()) return false;
    await Notifications.scheduleNotificationAsync({
      identifier: PUSH_ID,
      content: { title: message.title, body: message.body, sound: true, data: { kind: FIRST_STEP_KIND, at } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(at), channelId: CHANNEL_ID },
    });
    if (!stillWanted()) {
      await cancelPending();
      return false;
    }
    announceReminders('first-step', [{ dateKey, kind: 'first_step' }]);
    return true;
  } catch (error) {
    console.warn('[notifications] first-step push did not schedule:', error);
    return false;
  }
}

/**
 * Lays the first-step notification when it is owed and none is waiting: the
 * permission came after the onboarding, so the one laid as it ended was
 * refused. Keeps the morning it was due (never moves it), and does nothing
 * once that morning is near or past. Returns whether one is now waiting.
 */
export async function layFirstStepIfOwed(now: number = Date.now()): Promise<boolean> {
  const at = firstStepDueAt();
  if (!reminderEnabled('morning') || at == null || at <= now || firstStepHandled()) return false;
  return serialize(() => layFirstStep(at, now));
}

/**
 * Development only (`walkito.dev://?firstStep=…`): `notify` lays the
 * notification five seconds from now, `due` makes now the routine's morning
 * so the next open shows it, `ready` puts the line over the plans.
 */
export async function devFirstStep(mode: 'notify' | 'due' | 'ready'): Promise<void> {
  if (!__DEV__) return;
  if (mode === 'ready') {
    setFirstStepReady(true);
    return;
  }
  kv.set(AT_KEY, Date.now());
  kv.remove(HANDLED_KEY);
  if (mode === 'due') return;
  await Notifications.requestPermissionsAsync();
  await ensureNotificationChannel();
  const message = firstStepMessage();
  await Notifications.scheduleNotificationAsync({
    identifier: PUSH_ID,
    content: { title: message.title, body: message.body, sound: true, data: { kind: FIRST_STEP_KIND } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5, channelId: CHANNEL_ID },
  });
}

async function pendingRequest(): Promise<Notifications.NotificationRequest | null> {
  try {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    return scheduled.find((request) => request.identifier === PUSH_ID) ?? null;
  } catch {
    return null;
  }
}

export async function firstStepPendingAt(): Promise<number | null> {
  await queue;
  const pending = await pendingRequest();
  if (pending == null) return null;
  const at = pending.content.data?.at;
  return typeof at === 'number' && Number.isFinite(at) ? at : firstStepDueAt();
}

export function firstStepDueNow(now: number = Date.now()): boolean {
  return reminderEnabled('morning') && firstStepDueInApp(now, firstStepDueAt(), firstStepHandled());
}

/** Whether a tapped notification is the first-step one. */
export function isFirstStepTap(response: Notifications.NotificationResponse | null): boolean {
  return response?.notification.request.content.data?.kind === FIRST_STEP_KIND;
}

let ready = false;
const listeners = new Set<() => void>();

export function setFirstStepReady(next: boolean): void {
  if (ready === next) return;
  ready = next;
  for (const listener of listeners) listener();
}

export function useFirstStepReady(): boolean {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => ready,
    () => false,
  );
}
