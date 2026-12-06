import type { PaywallPeriod, Plan, StorePeriod } from '@/entities/purchase';
import type { Translate } from '@/shared/lib/i18n';

import { afterPeriod, offerOn, type ChargeStop } from './plans';

/** What a stop is drawn with, by name: the view maps each to its glyph. */
export type RailIconV3 = 'unlock' | 'reminder' | 'card' | 'renew' | 'forever';

export type RailStopV3 = { at: number; text: string; icon: RailIconV3 };

const EVERY: Readonly<Record<PaywallPeriod, StorePeriod>> = {
  weekly: { unit: 'week', count: 1 },
  monthly: { unit: 'month', count: 1 },
  annual: { unit: 'year', count: 1 },
  lifetime: { unit: 'year', count: 1 },
};

/**
 * The chosen plan's dates for the rail, so that every plan has some (spec E4).
 *
 * `stops` is what `chargeTimeline` gave for it: a free trial's three stops, or
 * a lower first period's two. They are used as they are, with their glyphs.
 * Where it gave none, the plain case is written here: a free trial too short
 * to be reminded of (today, then its first payment), a plain subscription
 * (today's payment, then the next one a billing period on), and lifetime
 * (the one payment, nothing renews). Every figure is the store's own string.
 * No plan, no rail. `reminds` is false when no reminder can reach her (the
 * stops then carry a line that promises none), and the middle glyph is not
 * the bell.
 */
export function railStopsV3(
  kind: PaywallPeriod,
  plan: Plan | null,
  stops: readonly ChargeStop[] | null,
  now: number,
  t: Translate,
  reminds = true,
): RailStopV3[] {
  if (plan == null) return [];
  if (kind === 'lifetime') return [{ at: now, text: t('offer3.rail.once', { price: plan.priceString }), icon: 'forever' }];
  if (stops != null && stops.length > 0) {
    const icons: readonly RailIconV3[] = stops.length >= 3 ? ['unlock', reminds ? 'reminder' : 'renew', 'card'] : ['card', 'renew'];
    return stops.map((stop, i) => ({ ...stop, icon: icons[i] ?? 'card' }));
  }
  const offer = offerOn(kind, plan);
  if (offer?.kind === 'free-trial') {
    return [
      { at: now, text: t('offer.timeline.todayFree'), icon: 'unlock' },
      { at: afterPeriod(now, offer.period), text: t('offer.timeline.charge', { price: plan.priceString }), icon: 'card' },
    ];
  }
  const price = plan.priceString;
  const renews = kind === 'annual' ? t('offer.timeline.renewYear', { price }) : kind === 'weekly' ? t('offer3.rail.renewWeek', { price }) : t('offer.timeline.renewMonth', { price });
  return [
    { at: now, text: t('offer.timeline.charge', { price }), icon: 'card' },
    { at: afterPeriod(now, plan.billingPeriod ?? EVERY[kind]), text: renews, icon: 'renew' },
  ];
}

/** How tall the rail card is for `n` stops: 42 a row, 6 between rows, 12 of air above and below (spec E4). */
export function railHeightV3(n: number): number {
  return 24 + n * 42 + Math.max(n - 1, 0) * 6;
}
