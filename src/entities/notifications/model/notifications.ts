import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { setPerson, track, type NotificationPlacement, type NotificationsPermission } from '@/shared/lib/analytics';
import { getLanguage, translatorFor } from '@/shared/lib/i18n';
import { kv } from '@/shared/lib/storage';
import { currentUserId, supabase } from '@/shared/lib/supabase';

import type { Message } from './copy';
import { offerPushesAllowed } from './offer-prefs';

/**
 * Local notifications: the permission ask, and the one message we send.
 *
 * Everything here is written to degrade rather than throw. Notifications are a
 * nice-to-have on top of the flow, and a permission call that red-screens on a
 * simulator or an older runtime would take the whole onboarding down with it.
 *
 * Wording comes from `translatorFor(getLanguage())` rather than `useT()`: both
 * schedulers below run outside the React tree — one as the app leaves the
 * foreground, one from a purchase listener — and neither has a component to
 * hold a hook. Like the plan window, the text is baked in when the request is
 * made, so a language change is picked up the next time these run.
 */

/**
 * Marks the win-back, so a tap on either half can be told apart from any other
 * notification the app might send later.
 *
 * Matched on the payload rather than on the identifier: there are two messages
 * and only one thing they both mean, and a listener checking two ids is one
 * refactor away from silently missing one of them.
 */
/**
 * Android's channel for everything the app sends. Android 8+ files every
 * notification under a channel the user can mute on its own; without one they
 * land in a nameless "Miscellaneous", and Android 13 shows no permission prompt
 * until a channel exists. iOS ignores it.
 */
export const CHANNEL_ID = 'reminders';

let deletingAccount = false;
const scheduling = new Set<Promise<string>>();

export function canSchedule(): boolean {
  return !deletingAccount && kv.getBoolean('session/onboarded') === true;
}

export async function scheduleNotification(request: Notifications.NotificationRequestInput): Promise<void> {
  if (!canSchedule()) return;
  const pending = Notifications.scheduleNotificationAsync(request);
  scheduling.add(pending);
  try {
    await pending;
  } finally {
    scheduling.delete(pending);
  }
}

export async function clearAccountNotifications(): Promise<void> {
  deletingAccount = true;
  await Promise.allSettled(scheduling);
  await Notifications.cancelAllScheduledNotificationsAsync().catch(() => {});
  await Notifications.dismissAllNotificationsAsync().catch(() => {});
  try {
    Notifications.clearLastNotificationResponse();
  } catch {}
}

let channelReady: Promise<void> | null = null;

/** Creates the channel once per process. Safe to call before every schedule. */
export function ensureNotificationChannel(): Promise<void> {
  if (Platform.OS !== 'android') return Promise.resolve();
  channelReady ??= Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: translatorFor(getLanguage())('notifications.channelName'),
    importance: Notifications.AndroidImportance.DEFAULT,
  })
    .then(() => undefined)
    .catch(() => {
      channelReady = null;
    });
  return channelReady;
}

export const WINBACK_KIND = 'offer-winback';

/** Marks the push the server sends when someone uses your invite code. */
export const REFERRAL_KIND = 'referral-redeemed';

/**
 * Hands this device's push address to the backend.
 *
 * Only ever *uses* permission, never asks for it. The ask belongs to the
 * onboarding screen that explains why it is wanted; doing it here would put a
 * system dialog in front of whatever the user was actually doing.
 *
 * Called on every launch rather than once. Push tokens rotate without warning —
 * a reinstall, a restore from backup — and the cheapest way to hold a working
 * one is to overwrite it whenever the app happens to know it. The server-side
 * upsert makes repeating it free.
 *
 * Returns false for every ordinary reason it might not happen: no backend, no
 * permission, a simulator with no push service. None of those is an error worth
 * telling anyone about.
 */
export async function registerPushToken(): Promise<boolean> {
  const client = supabase;
  if (client == null) return false;
  if (!(await notificationsAllowed())) return false;
  if ((await currentUserId()) == null) return false;

  // Required by Expo's push service on a bare or dev build; without it the
  // call throws rather than returning an empty token.
  const projectId = Constants.expoConfig?.extra?.eas?.projectId as string | undefined;
  if (projectId == null) return false;

  try {
    const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId });
    const { error } = await client.rpc('save_push_token', { p_token: token });
    if (error != null) {
      console.warn('[notifications] could not store the push token', error.message);
      return false;
    }
    return true;
  } catch (error) {
    // Simulators have no push service at all, which is the common case here
    // rather than a failure worth surfacing.
    console.warn('[notifications] no push token on this device', error);
    return false;
  }
}

/** One message, one identifier — `cancelWinback` clears it by this. */
const WINBACK_ID = 'offer-winback';

/**
 * Foreground presentation.
 *
 * Set once, at module scope, because the handler has to be installed before
 * any notification can arrive. Banners are shown even with the app open: the
 * only message this app sends is one the user is meant to act on.
 */
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function notificationsAllowed(): Promise<boolean> {
  try {
    const { granted } = await Notifications.getPermissionsAsync();
    return granted;
  } catch {
    return false;
  }
}

/**
 * Whether the system's dialog can still be shown: the question has not been
 * answered. False once it is granted (nothing to ask) or refused for good (it
 * cannot be asked again).
 */
export async function notificationsAskable(): Promise<boolean> {
  try {
    const { granted, canAskAgain, status } = await Notifications.getPermissionsAsync();
    return !granted && canAskAgain && status === 'undetermined';
  } catch {
    return false;
  }
}

/**
 * Asks, and reports what came back.
 *
 * iOS only ever presents this dialog once per install, which is exactly why
 * the flow spends a screen explaining what the app will send before calling
 * it. A silent request behind a "Continue" would spend the one ask the app
 * gets on a user who has not been told anything.
 *
 * The answer is tracked (`notifications_answered`), from the one place the
 * system is asked: until 1.0.13 nothing recorded it, so nobody could say what
 * share of the people a reminder is meant for can receive one.
 */
export async function requestNotificationAccess(placement?: NotificationPlacement): Promise<boolean> {
  try {
    await ensureNotificationChannel();
    const { granted, canAskAgain, status } = await Notifications.getPermissionsAsync();
    if (granted) return true;
    if (!canAskAgain && status !== 'undetermined') return false;
    const result = await Notifications.requestPermissionsAsync({
      ios: { allowAlert: true, allowSound: true, allowBadge: false },
    });
    track('notifications_answered', placement == null ? { granted: result.granted } : { granted: result.granted, placement });
    reportPermission(permissionOf(result));
    if (result.granted) for (const listener of grantListeners) listener();
    return result.granted;
  } catch {
    return false;
  }
}

const grantListeners = new Set<() => void>();

/** Calls `listener` whenever the system's dialog is answered yes. The scheduler
 * lays the week at once rather than at the next open. Returns the unsubscribe. */
export function onNotificationsGranted(listener: () => void): () => void {
  grantListeners.add(listener);
  return () => grantListeners.delete(listener);
}

function permissionOf({ granted, status }: Notifications.NotificationPermissionsStatus): NotificationsPermission {
  if (granted) return 'granted';
  return status === 'denied' ? 'denied' : 'undetermined';
}

/** What the person property was last set to in this run of the app. */
let reported: NotificationsPermission | null = null;

function reportPermission(permission: NotificationsPermission): void {
  if (permission === reported) return;
  reported = permission;
  setPerson({ notifications_permission: permission });
}

/**
 * Puts the system's current answer on the PostHog person
 * (`notifications_permission`). Called at every return to the foreground,
 * because it can be changed in iOS Settings without the app knowing; sent
 * once per launch and again only when it changes.
 */
export async function reportNotificationPermission(): Promise<void> {
  try {
    reportPermission(permissionOf(await Notifications.getPermissionsAsync()));
  } catch {
    // No answer to report: leave the property as it was.
  }
}

/**
 * What the win-back says. Apart from `scheduleWinback` so the development
 * preview shows exactly these words.
 */
export function winbackMessage(percent: number, name?: string): Message {
  const t = translatorFor(getLanguage());
  const who = name != null && name.trim().length > 0 ? name.trim() : null;
  return {
    title:
      who != null
        ? t('notifications.offerWaitNamed', { name: who, percent })
        : t('notifications.offerWait', { percent }),
    body: t('notifications.offerWaitBody'),
  };
}

/**
 * The win-back: one message, sent as the app goes to the background.
 *
 * It says what is on offer and nothing else. It used to be two banners a second
 * apart — a drawn-out "stoppp" and then the price — and pleading is the tone a
 * reviewer and a user both read as the app wanting something, which it is.
 *
 * `trigger: null` — deliver now, not schedule. iOS has already moved the app to
 * the background by the time this runs, so the banner lands on the home screen
 * the user has just arrived at.
 *
 * Returns whether it was accepted, so a refused permission and a delivered
 * banner are distinguishable from the outside; nothing consumes that today,
 * since there is no screen left to show a failure on.
 */
export async function scheduleWinback(percent: number, name?: string): Promise<boolean> {
  // An offer: held when offers are turned off in Settings (guideline 4.5.4).
  if (!offerPushesAllowed()) return false;
  await ensureNotificationChannel();
  const message = winbackMessage(percent, name);
  try {
    // The gift on iPhone; see `attachment.ts`.
    await scheduleNotification({
      identifier: WINBACK_ID,
      content: {
        title: message.title,
        body: message.body,
        sound: true,
        data: { kind: WINBACK_KIND },
      },
      trigger: Platform.OS === 'android' ? { channelId: CHANNEL_ID } : null,
    });
    return true;
  } catch (error) {
    // Reported rather than swallowed: a silent catch here is indistinguishable
    // from a notification that scheduled fine and was never tapped.
    console.warn('[notifications] win-back did not schedule:', error);
    return false;
  }
}

/**
 * Clears the message when the user comes back on their own.
 *
 * Both steps matter now that delivery is immediate: cancelling covers the
 * rare case where it has not gone out yet, and dismissing takes the banner out
 * of Notification Centre if it has. Someone already looking at the offer again
 * should not find a note telling them to come back to it.
 */
export async function cancelWinback(): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(WINBACK_ID);
  } catch {
    // Never scheduled, or already delivered. Either way, nothing to do.
  }
  try {
    await Notifications.dismissNotificationAsync(WINBACK_ID);
  } catch {
    // Nothing in the tray under that identifier.
  }
}

export { Notifications };

/** The kind tag on the programme-expiry warning, so the plan scheduler and the
 * delivery listener can tell it apart from a daily message. */
export const EXPIRY_KIND = 'program-expiry';

/** One fixed identifier, not a fresh one per call. iOS replaces a pending
 * request that shares an identifier, which is what makes `sync` below
 * idempotent — it runs on every foreground and must not stack up seven copies
 * of the same warning. */
const EXPIRY_ID = 'program-expiry-notice';

/** How long before access ends the warning lands. A week is long enough to
 * decide and short enough to still be about something happening. */
const EXPIRY_NOTICE_DAYS = 7;

/** What the expiry notice says. Apart from `syncExpiryNotice` so the
 * development preview shows exactly these words. */
export function expiryMessage(): Message {
  const t = translatorFor(getLanguage());
  return { title: t('notifications.expiryTitle'), body: t('notifications.expiryBody') };
}

/**
 * Warn, once, a week before access with a fixed end date runs out.
 *
 * Scheduled locally rather than pushed, because the date is known on the device
 * the moment the access is granted and a local trigger needs no server and no
 * push token. `endsAt` comes from the purchase, so a later one moves the
 * warning rather than adding a second one.
 *
 * Passing null cancels — which is the auto-renewing subscriber's case (the
 * store renews, there is no end to warn about), and the case where access has
 * already lapsed. Both would otherwise leave a warning pending about an end
 * date that no longer means anything.
 *
 * The body is the part that matters. Somebody who reads "your access ends" and
 * nothing else has to assume their logs go with it, and they do not — so the
 * reassurance travels in the same breath as the warning rather than waiting to
 * be discovered on a paywall.
 */
export async function syncExpiryNotice(endsAt: Date | null): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(EXPIRY_ID);
  } catch {
    // Nothing pending under that identifier, which is the normal case on a
    // first run. Not an error and not worth a line in the log.
  }

  if (endsAt == null) return;

  const at = new Date(endsAt.getTime() - EXPIRY_NOTICE_DAYS * 86_400_000);
  // Already past — somebody who buys with less than a week left, or opens the
  // app inside the final week. A trigger in the past fires immediately on iOS,
  // which would greet them with a warning the instant they launched.
  if (at.getTime() <= Date.now()) return;

  const message = expiryMessage();
  try {
    // The crown and key on iPhone; see `attachment.ts`.
    await scheduleNotification({
      identifier: EXPIRY_ID,
      content: {
        title: message.title,
        body: message.body,
        sound: true,
        data: { kind: EXPIRY_KIND },
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: CHANNEL_ID },
    });
  } catch (error) {
    console.warn('[notifications] expiry notice did not schedule:', error);
  }
}
