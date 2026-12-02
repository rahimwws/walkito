import type { PaywallPeriod, Plan } from '@/entities/purchase';
import type { Translate } from '@/shared/lib/i18n';

import { offerOn, periodText, yearSavingPercent } from './plans';

/** One plan card's words, from what the store offers this customer (spec E5). */
export type CardV3 = {
  title: string;
  /** The violet pill after the name: the trial's length, or what a plain year saves. */
  tag: string | null;
  /** Under the name. */
  note: string | null;
  /** The price phrase, its `[marked]` span the amount billed. Null until the store answers. */
  phrase: string | null;
};

/**
 * What a card says. The amount billed is always the marked figure and always
 * the store's own string; nothing is calculated (no per-month or per-week
 * figure), and nothing says "free" or "first year" for a customer the store
 * does not give it to (`offerOn`).
 *
 * `monthly` is the monthly plan beside the yearly, for the saving on a plain
 * yearly price: the one place a percentage holds every year.
 */
export function cardV3(kind: PaywallPeriod, plan: Plan | null, monthly: Plan | null, t: Translate): CardV3 {
  const title = t(kind === 'annual' ? 'offer.plans.yearly' : kind === 'monthly' ? 'offer.plans.monthly' : kind === 'weekly' ? 'offer.weeklyTitle' : 'offer.plans.lifetime');
  if (plan == null) return { title, tag: null, note: null, phrase: null };
  const price = plan.priceString;
  const offer = offerOn(kind, plan);
  if (kind === 'lifetime') return { title, tag: null, note: t('offer3.card.noteOnce'), phrase: t('offer3.card.priceOnce', { price }) };
  if (kind === 'weekly') return { title, tag: null, note: t('offer3.card.noteWeek'), phrase: t('offer3.card.priceWeek', { price }) };

  const year = kind === 'annual';
  if (offer?.kind === 'free-trial') {
    return {
      title,
      tag: t('offer3.card.trialBadge', { period: periodText(offer.period, t) }),
      note: null,
      phrase: t(year ? 'offer3.card.priceYear' : 'offer3.card.priceMonth', { price }),
    };
  }
  if (offer?.kind === 'pay-up-front') {
    return year
      ? { title, tag: null, note: t('offer3.card.noteFirstYear', { price }), phrase: t('offer3.card.priceFirstYear', { intro: offer.priceString }) }
      : { title, tag: null, note: t('offer3.card.noteFirstMonth', { price }), phrase: t('offer3.card.priceFirstMonth', { intro: offer.priceString }) };
  }
  if (year) {
    const saving = yearSavingPercent(plan, monthly);
    return {
      title,
      tag: saving != null ? t('offer3.card.save', { percent: saving }) : null,
      note: t('offer3.card.noteYear'),
      phrase: t('offer3.card.priceYear', { price }),
    };
  }
  return { title, tag: null, note: t('offer3.card.noteMonth'), phrase: t('offer3.card.priceMonth', { price }) };
}
