import type { PaywallPeriod, Plan } from '@/entities/purchase';
import type { Language, Translate } from '@/shared/lib/i18n';

import { checkoutReceipt } from './checkout';
import { afterPeriod, freeDaysOf } from './plans';

export function receiptFor(kind: PaywallPeriod, plan: Plan, now: number, language: Language, t: Translate,
  android: boolean, reminder: ((charge: number) => number) | null) {
  const receipt = checkoutReceipt(kind, plan, now, language, t, android);
  const trial = plan.intro?.kind === 'free-trial';
  const period = plan.intro?.period ?? plan.billingPeriod;
  const at = period && afterPeriod(now, period);
  const date = (time: number) => new Intl.DateTimeFormat(language, {
    month: 'long', day: 'numeric', year: period?.unit === 'year' ? 'numeric' : undefined,
  }).format(time);
  const alert = at && trial && reminder ? reminder(at) : null;
  const week = kind === 'annual' && freeDaysOf(kind, plan) === 7;
  return {
    ...receipt,
    name: kind === 'annual' ? t('homeOffer.tab.year') : kind === 'monthly' ? t('homeOffer.tab.month') : receipt.name,
    action: week ? t('sell.week') : receipt.action,
    terms: trial && kind === 'annual' && !android ? t('sell.trial', { price: plan.priceString }) : receipt.terms,
    dates: [
      receipt.today,
      ...(alert && alert > now ? [t('sell.remind', { date: date(alert) })] : []),
      ...(at ? [t('paymentCare.chargeOn', { date: date(at), price: plan.priceString })] : []),
    ],
    cancel: trial && at && !android ? t('sell.cancel', { date: date(at - 86400000) }) : null,
  };
}

export type Bill = ReturnType<typeof receiptFor>;
