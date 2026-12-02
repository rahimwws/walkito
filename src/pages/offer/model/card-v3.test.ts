import { describe, expect, mock, test } from 'bun:test';

import type { IntroOffer, Plan, StorePeriod } from '@/entities/purchase';
import { LANGUAGES, translatorFor } from '@/shared/lib/i18n';

mock.module('@/entities/purchase', () => ({
  samePeriod: (a: StorePeriod, b: StorePeriod) => a.unit === b.unit && a.count === b.count,
}));
const { cardV3 } = await import('./card-v3');

const t = translatorFor('en');

function plan(period: Plan['period'], price: number, intro: IntroOffer | null, billing: StorePeriod | null): Plan {
  const display = `$${price.toFixed(2)}`;
  return {
    token: period,
    period,
    product: { id: `walkito_${period}`, price, currencyCode: 'USD', display },
    priceString: display,
    pricePerMonthString: null,
    pricePerWeekString: null,
    billingPeriod: billing,
    isLifetime: period === 'lifetime',
    isPass: false,
    intro,
  };
}

const month: StorePeriod = { unit: 'month', count: 1 };
const year: StorePeriod = { unit: 'year', count: 1 };
const trial: IntroOffer = { kind: 'free-trial', period: { unit: 'week', count: 1 } };
const upFront = (period: StorePeriod): IntroOffer => ({ kind: 'pay-up-front', price: 29.99, priceString: '$29.99', period });

describe('what a plan card says', () => {
  test('monthly with a free week: the tag says it, the amount billed is the monthly price', () => {
    const card = cardV3('monthly', plan('monthly', 9.99, trial, month), null, t);
    expect(card).toEqual({ title: 'Monthly', tag: '1 week free', note: null, phrase: '[$9.99] per month' });
  });

  test('monthly with a lower first month', () => {
    const card = cardV3('monthly', plan('monthly', 9.99, { kind: 'pay-up-front', price: 4.99, priceString: '$4.99', period: month }, month), null, t);
    expect(card).toEqual({ title: 'Monthly', tag: null, note: 'Then $9.99 a month.', phrase: '[$4.99] first month' });
  });

  test('monthly, plain', () => {
    expect(cardV3('monthly', plan('monthly', 9.99, null, month), null, t)).toEqual({
      title: 'Monthly',
      tag: null,
      note: 'Billed every month.',
      phrase: '[$9.99] per month',
    });
  });

  test('yearly with its first year paid up front: no saving tag, the first year is the figure', () => {
    const monthly = plan('monthly', 9.99, trial, month);
    const card = cardV3('annual', plan('annual', 49.99, upFront(year), year), monthly, t);
    expect(card).toEqual({ title: 'Yearly', tag: null, note: 'Then $49.99 a year.', phrase: '[$29.99] first year' });
  });

  test('yearly with a free trial', () => {
    const card = cardV3('annual', plan('annual', 49.99, trial, year), null, t);
    expect(card).toEqual({ title: 'Yearly', tag: '1 week free', note: null, phrase: '[$49.99] per year' });
  });

  test('a plain yearly price carries the saving, when it saves', () => {
    const monthly = plan('monthly', 9.99, null, month);
    expect(cardV3('annual', plan('annual', 59.99, null, year), monthly, t).tag).toBe('Save 49% vs monthly');
    expect(cardV3('annual', plan('annual', 59.99, null, year), null, t).tag).toBeNull();
    expect(cardV3('annual', plan('annual', 59.99, null, year), monthly, t).note).toBe('Billed once a year.');
  });

  test('lifetime and weekly', () => {
    expect(cardV3('lifetime', plan('lifetime', 99.99, null, null), null, t)).toEqual({
      title: 'Lifetime',
      tag: null,
      note: 'One payment, ever.',
      phrase: '[$99.99] one time',
    });
    expect(cardV3('weekly', plan('weekly', 2.99, null, { unit: 'week', count: 1 }), null, t).phrase).toBe('[$2.99] per week');
  });

  test('no plan yet: the name alone', () => {
    expect(cardV3('monthly', null, null, t)).toEqual({ title: 'Monthly', tag: null, note: null, phrase: null });
  });

  test('every language marks exactly one figure in every phrase', () => {
    for (const language of LANGUAGES) {
      const tr = translatorFor(language);
      const cards = [
        cardV3('monthly', plan('monthly', 9.99, trial, month), null, tr),
        cardV3('annual', plan('annual', 49.99, upFront(year), year), null, tr),
        cardV3('lifetime', plan('lifetime', 99.99, null, null), null, tr),
      ];
      for (const card of cards) expect((card.phrase ?? '').match(/\[[^\]]+\]/g)?.length).toBe(1);
    }
  });
});
