import type { NotificationOpenType } from '@/shared/lib/analytics';

/**
 * What a tapped notification is, for `notification_opened`.
 *
 * Read from the `data` every notification the app lays carries: its `kind`
 * (the `*_KIND` constants), and for the two that say more, which Day 1
 * reminder (`reminder`) and which of the plan's own nudges (`notification`).
 * A preview from the dev menu is nobody's tap and reads as null.
 *
 * Kept free of expo-notifications so the unit tests can load it.
 */

const KNOWN: ReadonlySet<NotificationOpenType> = new Set<NotificationOpenType>([
  'trial-ending',
  'next-day',
  'day-one',
  'first-step',
  'plan-notification',
  'steps-check',
  'on-feet-check',
  'offer-winback',
  'program-expiry',
  'referral-redeemed',
]);

/** Must match `PREVIEW_KIND` in `preview.ts`, which imports the module this file stays clear of. */
const PREVIEW = 'dev-preview';

const PLAN_TYPES = new Set(['session', 'retest', 'winback', 'checkin', 'streak', 'block', 'trial']);
const REASONS = new Set(['ready', 'note', 'new', 'check', 'checkToday', 'score', 'progress', 'weekIn', 'rest', 'plain']);

export type NotificationOpen = { type: NotificationOpenType; reminder?: 1 | 2; plan?: string; reason?: string };

/**
 * When a notification was delivered, in ms.
 *
 * The system's `date` is seconds on iOS and ms on Android, so `Date.now() -
 * date < 60_000` — how the on-feet and first-step taps from a cold start were
 * told fresh from stale — was never true on an iPhone: a tap that launched the
 * app opened nothing. Anything below 10^11 is seconds (that is the year 1973
 * in ms, and 5138 in seconds).
 */
export function notificationTimeMs(date: number): number {
  return date < 1e11 ? date * 1000 : date;
}

export function notificationOpenOf(data: Readonly<Record<string, unknown>> | null | undefined): NotificationOpen | null {
  const kind = typeof data?.kind === 'string' ? data.kind : null;
  if (kind === PREVIEW) return null;
  const type: NotificationOpenType = kind != null && KNOWN.has(kind as NotificationOpenType) ? (kind as NotificationOpenType) : 'other';
  if (type === 'day-one') return { type, reminder: data?.reminder === 2 ? 2 : 1 };
  if (type === 'plan-notification' && typeof data?.notification === 'string' && PLAN_TYPES.has(data.notification)) {
    return data.notification === 'trial' && typeof data.reason === 'string' && REASONS.has(data.reason)
      ? { type, plan: data.notification, reason: data.reason }
      : { type, plan: data.notification };
  }
  return { type };
}
