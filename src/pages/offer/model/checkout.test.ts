import { describe, expect, test } from 'bun:test';

import type { Offering, Plan } from '@/entities/purchase';
import { LANGUAGES, translatorFor } from '@/shared/lib/i18n';

import { checkoutPlans, checkoutReceipt, checkoutScene, featuredSession } from './checkout';
import { firstYearOffer } from './gift';
import { appleLineup, firstChoice, shownKinds } from './lineup';

const products = {
  annualTrial: 'walkito_annual_trial', annual: 'walkito_annual', monthly: 'walkito_monthly', lifetime: 'walkito_lifetime',
  monthlyTrial: 'walkito_monthly_trial', annualOffer: 'walkito_annual_offer', lifetimeOffer: 'walkito_lifetime_offer',
} as const;

test('legacy checkout follows the locked session, then the profile, but never shows activity during a pause', () => {
  const facts = { paused: false, pain: false };
  expect(checkoutScene(facts)).toBe('post_run');
  expect(checkoutScene({ ...facts, pain: true })).toBe('morning');
  expect(checkoutScene({ ...facts, role: 'running' })).toBe('pre_run');
  expect(checkoutScene({ ...facts, goal: 'shift' })).toBe('at_work_standing');
  expect(checkoutScene({ ...facts, role: 'running', routine: 'pre_tennis' })).toBe('pre_tennis');
  expect(checkoutScene({ ...facts, routine: 'first_steps' })).toBe('morning');
  expect(checkoutScene({ ...facts, routine: 'aching' })).toBe('first_steps');
  expect(checkoutScene({ ...facts, paused: true, routine: 'pre_run' })).toBe('flare');
});

const trial: Plan = {
  product: { id: products.annualTrial, currencyCode: 'USD', price: 59.99, display: '$59.99' },
  period: 'annual', billingPeriod: { unit: 'year', count: 1 }, token: 'trial:annual_trial',
  intro: { kind: 'free-trial', period: { unit: 'week', count: 1 } }, isLifetime: false, isPass: false,
  priceString: '$59.99', pricePerMonthString: null, pricePerWeekString: null,
};
const monthly: Plan = {
  ...trial, product: { ...trial.product, id: products.monthly, price: 14.99, display: '$14.99' },
  token: 'default:$rc_monthly', priceString: '$14.99', period: 'monthly', intro: null, billingPeriod: { unit: 'month', count: 1 },
};
const lifetime: Plan = {
  ...trial, product: { ...trial.product, id: products.lifetime, price: 99.99, display: '$99.99' },
  token: 'default:$rc_lifetime', priceString: '$99.99', period: 'lifetime', intro: null, billingPeriod: null, isLifetime: true,
};
const exit: Plan = {
  ...trial, product: { ...trial.product, id: products.annualOffer, price: 49.99, display: '$49.99' },
  token: 'offer:annual_offer', priceString: '$49.99',
  intro: { kind: 'pay-up-front', period: { unit: 'year', count: 1 }, price: 29.99, priceString: '$29.99' },
};
const standard: Offering = { identifier: 'default', annual: null, monthly, lifetime, weekly: null, pass: null };
const shelves = {
  standard, trial: { ...standard, identifier: 'trial', annual: trial }, offer: { ...standard, identifier: 'offer', annual: exit },
};
const now = new Date(2026, 11, 18, 9).getTime();
const receipt = (plan: Plan) => checkoutReceipt(plan.period === 'pass' ? 'annual' : plan.period, plan, now, 'en', translatorFor('en'), false);

describe('First Light checkout', () => {
  test('the eligible annual bills a week from today; no intro bills the full amount today', () => {
    expect(receipt(trial)).toMatchObject({
      title: 'Try it free for 7 days.', action: 'Start my free week', due: '$0.00', total: '$59.99/year',
      note: 'Dec 25, 2026 · First charge after 7 days free', option: '7 days free, then $59.99/year',
    });
    const plain = receipt({ ...trial, intro: null });
    expect(plain).toMatchObject({ action: 'Subscribe for $59.99', total: '$59.99/year', due: '$59.99' });
    expect(JSON.stringify(plain)).not.toContain('free');
  });
  test('a changed duration and storefront are used for every label, including across years', () => {
    const changed: Plan = {
      ...trial, product: { ...trial.product, currencyCode: 'EUR', price: 42.45, display: '42,45 €' },
      priceString: '42,45 €', intro: { kind: 'free-trial', period: { unit: 'day', count: 14 } },
    };
    expect(receipt(changed)).toMatchObject({
      note: 'Jan 1, 2027 · First charge after 14 days free', action: 'Start my free trial', due: '0,00 €',
    });
    for (const language of LANGUAGES) {
      const item = checkoutReceipt('annual', changed, now, language, translatorFor(language), false);
      for (const line of [item.terms, item.option, item.total]) expect(line).toContain(changed.priceString);
      for (const line of Object.values(item)) expect(line).not.toMatch(/[$\[\]{}]/);
    }
  });
  test('only an eligible first-year alternative uses its own renewal, not the trial’s price', () => {
    const offer = firstYearOffer(shelves.offer, { wall: false, comeback: false, seen: false })!;
    expect(offer.plan).toBe(exit);
    const item = receipt(offer.plan);
    expect(item).toMatchObject({
      due: '$29.99', action: 'Start my year for $29.99', total: '$29.99', note: 'No trial · Then $49.99/year',
    });
    expect(item.terms).toContain('$49.99/year');
    expect(JSON.stringify(item)).not.toContain('$59.99');
  });
  test('the monthly StoreKit introductory price is not a free trial', () => {
    const intro = { kind: 'pay-up-front', price: 4.99, priceString: '$4.99', period: { unit: 'month', count: 1 } } as const;
    expect(receipt({ ...monthly, product: { ...monthly.product, price: 9.99, display: '$9.99' }, intro, priceString: '$9.99' }))
      .toMatchObject({ name: 'Monthly', due: '$4.99', note: 'No trial · Then $9.99/month', action: 'Subscribe for $4.99' });
  });

  test('the plan card and both charges use the selected package and its actual term', () => {
    expect(receipt(trial)).toMatchObject({
      price: '$59.99', caption: 'per year', detail: '7 days free', highlight: '7 days',
      today: 'Today · $0', nextCharge: 'Dec 25 · $59.99',
    });
    expect(receipt({ ...trial, intro: null })).toMatchObject({
      detail: 'No trial', highlight: '', today: 'Today · $59.99', nextCharge: 'Dec 18, 2027 · $59.99',
    });
    expect(receipt({
      ...monthly, intro: { kind: 'pay-up-front', price: 4.99, priceString: '$4.99', period: { unit: 'month', count: 1 } },
    })).toMatchObject({
      price: '$14.99', caption: 'per month', detail: '$4.99 first month', highlight: '',
      today: 'Today · $4.99', nextCharge: 'Jan 18 · $14.99',
    });
    expect(receipt(lifetime)).toMatchObject({
      price: '$99.99', caption: 'one time', detail: 'Pay once', today: 'Today · $99.99', nextCharge: 'No renewal',
    });
    expect(receipt(exit)).toMatchObject({
      price: '$49.99', due: '$29.99', title: 'Save on your first year', today: 'Today · $29.99', nextCharge: 'Dec 18, 2027 · $49.99',
    });
  });

  test('the local calendar, trial length, storefront formatting and Play terms survive translation', () => {
    const start = new Date(2027, 0, 31, 23, 50).getTime();
    const plan: Plan = {
      ...monthly, priceString: '12\u202f990,00 ₽', product: { ...monthly.product, currencyCode: 'RUB', price: 12990, display: '12\u202f990,00 ₽' },
      intro: { kind: 'free-trial', period: { unit: 'month', count: 1 } },
    };
    for (const language of LANGUAGES) {
      const t = translatorFor(language);
      const item = checkoutReceipt('monthly', plan, start, language, t, true);
      const date = new Intl.DateTimeFormat(language, { month: 'short', day: 'numeric' }).format(new Date(2027, 1, 28));
      expect(item.nextCharge).toBe(t('paymentCare.chargeOn', { date, price: plan.priceString }));
      expect(item.today).toBe(t('paymentCare.chargeNow', { price: '0 ₽' }));
      expect(item.detail).toContain(t('offer.plans.months', { count: 1 }));
      expect(item.terms).toContain(t('offer.plans.cancelAndroid'));
      expect(item.action).toBe(t('offer.plans.ctaTrial'));
    }
  });

  test('changing plan updates the terms, due amount, and button together', () => {
    expect(receipt(monthly)).toMatchObject({
      due: '$14.99', action: 'Subscribe for $14.99', total: '$14.99/month', option: '$14.99/month, starting today',
    });
    expect(receipt(lifetime)).toMatchObject({
      due: '$99.99', action: 'Buy for $99.99', total: '$99.99', terms: 'One payment for lifetime access. No subscription.',
    });
    expect(receipt(lifetime).option).toContain('$99.99');
  });
  test('never offers the exit product in the primary lineup or sells an unsupported term', () => {
    const lineup = appleLineup(false);
    expect(checkoutPlans(shelves, lineup, products)).toEqual({ annual: trial, monthly, lifetime, weekly: null });
    for (const annual of [exit, { ...trial, billingPeriod: null }, { ...trial, priceString: '' }, { ...trial, isPass: true }]) {
      const plans = checkoutPlans({ ...shelves, trial: { ...shelves.trial, annual } }, lineup, products);
      expect(plans.annual).toBeNull();
      expect(firstChoice(lineup, shownKinds(lineup, plans, true))).toBe('monthly');
    }
  });
  test('the first goal and role order the gallery, with first steps taking priority', () => {
    expect(featuredSession('mornings', 'both')).toBe('first_steps');
    expect(featuredSession('shift', 'running')).toBe('at_work');
    expect(featuredSession('walk', 'feet')).toBe('at_work');
    expect(featuredSession('runs', 'walking')).toBe('pre_run');
    expect(featuredSession('walk', 'both')).toBe('pre_run');
    expect(featuredSession(undefined)).toBe('first_steps');
  });
});
