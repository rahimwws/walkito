import { kv } from '@/shared/lib/storage';

import { EMPTY_DELIVERY, type DeliveryState } from './limits';

const STATE_KEY = 'notify/delivery';

export function readDelivery(): DeliveryState {
  const raw = kv.getString(STATE_KEY);
  if (raw == null) return EMPTY_DELIVERY;
  try {
    const parsed = JSON.parse(raw) as Partial<DeliveryState>;
    return {
      sentOn: Array.isArray(parsed.sentOn) ? parsed.sentOn : [],
      sentByKind: typeof parsed.sentByKind === 'object' && parsed.sentByKind != null
        ? (parsed.sentByKind as DeliveryState['sentByKind'])
        : {},
      unopenedStreak: Number(parsed.unopenedStreak) || 0,
      pausedOn: typeof parsed.pausedOn === 'string' ? parsed.pausedOn : null,
      reentrySent: parsed.reentrySent === true,
    };
  } catch (error) {
    // An unreadable record costs the user a slightly chattier fortnight, not
    // the app. Never throw on the read path.
    console.warn('[notify] delivery record unreadable, starting fresh', error);
    return EMPTY_DELIVERY;
  }
}

export function writeDelivery(state: DeliveryState): void {
  kv.set(STATE_KEY, JSON.stringify(state));
}
