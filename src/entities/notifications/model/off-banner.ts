import { kv } from '@/shared/lib/storage';

/** How long "Reminders are off" stays away after she dismisses it. */
export const OFF_BANNER_QUIET_DAYS = 7;

const DISMISSED_KEY = 'notifications/off-banner-dismissed-at';
const DAY_MS = 86_400_000;

/** Whether the banner may show: reminders are refused, and it was not put
 * away within the last week. */
export function offBannerDue(denied: boolean, dismissedAt: number | null, now: number): boolean {
  if (!denied) return false;
  return dismissedAt == null || now - dismissedAt >= OFF_BANNER_QUIET_DAYS * DAY_MS;
}

export function offBannerDismissedAt(): number | null {
  const at = kv.getNumber(DISMISSED_KEY);
  return at != null && Number.isFinite(at) ? at : null;
}

export function dismissOffBanner(now: number = Date.now()): void {
  kv.set(DISMISSED_KEY, now);
}
