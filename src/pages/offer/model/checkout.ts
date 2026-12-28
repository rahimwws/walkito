import type { PaywallPeriod, Plan, PRODUCTS } from '@/entities/purchase';
import type { Language, Translate } from '@/shared/lib/i18n';

import { plansOf, type Lineup, type Shelves } from './lineup';
import { afterPeriod, describeCta, formatLike, freeDaysOf, offerOn, periodText } from './plans';

export function checkoutPlans(shelves: Shelves, lineup: Lineup, apple?: typeof PRODUCTS) {
  const plans = plansOf(shelves, lineup);
  const available = (kind: PaywallPeriod, ...ids: (string | undefined)[]) => {
    const plan = plans[kind];
    if (!plan || plan.period !== kind || plan.isPass || plan.isLifetime !== (kind === 'lifetime')) return null;
    if (apple && !ids.includes(plan.product.id)) return null;
    if (!plan.priceString.trim() || !plan.product.currencyCode.trim() || !Number.isFinite(plan.product.price) || plan.product.price <= 0) return null;
    const intro = plan.intro;
    if (intro && (!offerOn(kind, plan) || !Number.isInteger(intro.period.count) || intro.period.count < 1)) return null;
    if (intro?.kind === 'pay-up-front' && (
      (apple && kind === 'annual') || !intro.priceString.trim() || !(intro.price > 0 && intro.price < plan.product.price)
    )) return null;
    const period = plan.billingPeriod;
    if (kind === 'lifetime') return period == null ? plan : null;
    const unit = kind === 'annual' ? 'year' : kind === 'monthly' ? 'month' : 'week';
    return period?.unit === unit && period.count === 1 ? plan : null;
  };
  return {
    annual: available('annual', apple?.annualTrial, apple?.annual),
    monthly: available('monthly', apple?.monthly),
    lifetime: available('lifetime', apple?.lifetime),
    weekly: available('weekly'),
  };
}

export function featuredSession(goal: string | undefined, role?: string | null) {
  if (goal === 'mornings') return 'first_steps';
  if (goal === 'shift' || role === 'feet') return 'at_work';
  if (goal === 'runs' || role === 'running' || role === 'both') return 'pre_run';
  return 'first_steps';
}

export function checkoutScene({ paused, routine, goal, role, pain }: {
  paused: boolean; routine?: string; goal?: string; role?: string | null; pain: boolean;
}) {
  if (paused) return 'flare';
  if (routine === 'aching') return 'first_steps';
  if (routine === 'first_steps') return 'morning';
  if (routine) return routine;
  const session = featuredSession(goal, role);
  if (session === 'at_work') return 'at_work_standing';
  if (session === 'pre_run') return session;
  if (goal === 'mornings' || pain) return 'morning';
  return 'post_run';
}

export function checkoutReceipt(kind: PaywallPeriod, plan: Plan, now: number, language: Language, t: Translate, android: boolean) {
  const price = plan.priceString;
  const name = t(kind === 'annual' ? 'offer.plans.yearly' : kind === 'monthly' ? 'offer.plans.monthly'
    : kind === 'weekly' ? 'homeOffer.plan.weekly' : 'offer.plans.lifetime');
  const intro = offerOn(kind, plan);
  const due = intro?.kind === 'free-trial' ? formatLike(price, plan.product.price, 0)
    : intro?.kind === 'pay-up-front' ? intro.priceString : price;
  const period = intro?.period ?? plan.billingPeriod;
  const next = period ? afterPeriod(now, period) : undefined;
  const summary = {
    price, due,
    caption: t(kind === 'annual' ? 'offer.plans.perYear' : kind === 'monthly' ? 'offer.plans.perMonth'
      : kind === 'weekly' ? 'offer.plans.perWeek' : 'offer.plans.once'),
    today: t('paymentCare.chargeNow', { price: intro?.kind === 'free-trial' ? due.replace(/[.,]0+(?!\d)/, '') : due }),
    nextCharge: next == null ? t('paymentCare.noRenewal') : t('paymentCare.chargeOn', {
      date: new Intl.DateTimeFormat(language, {
        month: 'short', day: 'numeric', year: period?.unit === 'year' ? 'numeric' : undefined,
      }).format(next),
      price,
    }),
    highlight: '',
  };
  if (kind === 'lifetime') {
    return {
      ...summary, name, title: t('paymentCare.lifetime'), total: price, amount: price, detail: t('paymentCare.payOnce'),
      note: t('paymentCare.onePayment'), option: t('homeOffer.terms.lifetime', { price }),
      terms: t('paymentCare.onceTerms'), action: t('paymentCare.buy', { price }),
    };
  }

  const rate = t(kind === 'annual' ? 'paymentCare.yearRate' : kind === 'monthly' ? 'paymentCare.monthRate'
    : 'homeOffer.price.perWeek', { price });
  const playTerms = android ? describeCta(kind, plan, t, true).terms : null;
  if (intro?.kind === 'free-trial') {
    const days = freeDaysOf(kind, plan);
    const period = days == null ? periodText(intro.period, t) : t('offer.plans.days', { count: days });
    const date = new Intl.DateTimeFormat(language, { month: 'short', day: 'numeric', year: 'numeric' })
      .format(next);
    const title = days == null ? t('offer3.rail.title') : t('offer3.title.trial', { count: days });
    return {
      ...summary, name, title: title.replace(/[\[\]]/g, ''), highlight: title.match(/\[([^\]]+)\]/)?.[1] ?? '',
      total: rate, amount: price,
      detail: days == null ? t('offer3.card.trialBadge', { period }) : t('offer.plans.freeDays', { count: days }),
      note: t('paymentCare.firstCharge', { date, period }), option: t('paymentCare.freeThen', { period, rate }),
      terms: playTerms ?? t('paymentCare.trialTerms', { rate }),
      action: t(days === 7 ? 'offer.plans.ctaTrialWeek' : 'offer.plans.ctaTrial'),
    };
  }
  if (intro?.kind === 'pay-up-front') {
    const amount = intro.priceString;
    const year = kind === 'annual';
    return {
      ...summary,
      name: year ? t('paymentCare.first') : name,
      title: t(year ? 'paymentCare.firstYear' : 'paymentCare.monthly'),
      detail: t(year ? 'offer3.card.priceFirstYear' : 'offer3.card.priceFirstMonth', { intro: amount }).replace(/[\[\]]/g, ''),
      total: amount, amount, note: t('paymentCare.then', { rate }),
      option: t(year ? 'offer.plans.renewsUpfront' : 'offer.plans.renewsIntroMonth', { intro: amount, price }),
      terms: playTerms ?? t('paymentCare.discountTerms', { intro: amount, rate }),
      action: t(year ? 'paymentCare.startYear' : 'paymentCare.subscribe', { price: amount }),
    };
  }
  return {
    ...summary,
    name, title: t(kind === 'annual' ? 'paymentCare.annual' : kind === 'monthly' ? 'paymentCare.monthly' : 'paymentCare.access'),
    total: rate, amount: price, detail: t('paymentCare.noTrial'),
    note: t(kind === 'annual' ? 'paymentCare.plainYear' : kind === 'monthly' ? 'paymentCare.plainMonth' : 'offer3.card.noteWeek'),
    option: t('paymentCare.startingToday', { rate }),
    terms: playTerms ?? t('paymentCare.renews', { rate }), action: t('paymentCare.subscribe', { price }),
  };
}

export type Receipt = ReturnType<typeof checkoutReceipt>;
