import { describe, expect, mock, test } from 'bun:test';

import type { IntroOffer, Plan, StorePeriod } from '@/entities/purchase';
import { translatorFor } from '@/shared/lib/i18n';

mock.module('@/entities/purchase', () => ({
  samePeriod: (a: StorePeriod, b: StorePeriod) => a.unit === b.unit && a.count === b.count,
}));
const { chargeTimeline } = await import('./plans');
const { railHeightV3, railStopsV3 } = await import('./rail-v3');

const t = translatorFor('en');
const NOW = new Date(2026, 11, 2, 9, 0).getTime();
const DAY = 86_400_000;

function plan(period: Plan['period'], price: string, intro: IntroOffer | null, billing: StorePeriod | null): Plan {
  return {
    token: period,
    period,
    product: { id: `walkito_${period}`, price: 9.99, currencyCode: 'USD', display: price },
    priceString: price,
    pricePerMonthString: null,
    pricePerWeekString: null,
    billingPeriod: billing,
    isLifetime: period === 'lifetime',
    isPass: false,
    intro,
  };
}

const week: StorePeriod = { unit: 'week', count: 1 };
const monthTrial = plan('monthly', '$9.99', { kind: 'free-trial', period: week }, { unit: 'month', count: 1 });
const yearUpFront = plan('annual', '$49.99', { kind: 'pay-up-front', price: 29.99, priceString: '$29.99', period: { unit: 'year', count: 1 } }, { unit: 'year', count: 1 });
const lifetime = plan('lifetime', '$99.99', null, null);

const stopsFor = (kind: Parameters<typeof chargeTimeline>[0], p: Plan) => chargeTimeline(kind, p, NOW, 2, t);

describe('the rail under the offer', () => {
  test('a free week: the three stops chargeTimeline gave, with their glyphs', () => {
    const rail = railStopsV3('monthly', monthTrial, stopsFor('monthly', monthTrial), NOW, t);
    expect(rail.map((stop) => stop.icon)).toEqual(['unlock', 'reminder', 'card']);
    expect(rail.map((stop) => stop.text)).toEqual(['Full access, nothing to pay', 'We remind you before you pay', 'First payment: $9.99']);
    expect(rail[2]?.at).toBe(NOW + 7 * DAY);
  });

  test('a lower first year: today, then the year on', () => {
    const rail = railStopsV3('annual', yearUpFront, stopsFor('annual', yearUpFront), NOW, t);
    expect(rail.map((stop) => stop.icon)).toEqual(['card', 'renew']);
    expect(rail.map((stop) => stop.text)).toEqual(['$29.99 for your first year', 'Then $49.99 a year']);
    expect(new Date(rail[1]?.at ?? 0).getFullYear()).toBe(2027);
  });

  test('a plain subscription gets the two stops chargeTimeline leaves out', () => {
    const monthly = plan('monthly', '$9.99', null, { unit: 'month', count: 1 });
    const rail = railStopsV3('monthly', monthly, null, NOW, t);
    expect(rail.map((stop) => stop.text)).toEqual(['First payment: $9.99', 'Then $9.99 a month']);
    expect(new Date(rail[1]?.at ?? 0).getMonth()).toBe(0);
    const yearly = plan('annual', '$59.99', null, { unit: 'year', count: 1 });
    expect(railStopsV3('annual', yearly, null, NOW, t).map((stop) => stop.text)).toEqual(['First payment: $59.99', 'Then $59.99 a year']);
    const weekly = plan('weekly', '$2.99', null, week);
    const rail2 = railStopsV3('weekly', weekly, null, NOW, t);
    expect(rail2.map((stop) => stop.text)).toEqual(['First payment: $2.99', 'Then $2.99 a week']);
    expect(rail2[1]?.at).toBe(NOW + 7 * DAY);
  });

  test('a free trial too short to be reminded of: today, then the first payment', () => {
    const short = plan('monthly', '$9.99', { kind: 'free-trial', period: { unit: 'day', count: 2 } }, { unit: 'month', count: 1 });
    const rail = railStopsV3('monthly', short, stopsFor('monthly', short), NOW, t);
    expect(rail.map((stop) => stop.icon)).toEqual(['unlock', 'card']);
    expect(rail[1]?.at).toBe(NOW + 2 * DAY);
  });

  test('lifetime: one stop, and nothing renews', () => {
    const rail = railStopsV3('lifetime', lifetime, null, NOW, t);
    expect(rail).toEqual([{ at: NOW, text: 'One payment of $99.99. Nothing renews.', icon: 'forever' }]);
  });

  test('no plan, no rail', () => {
    expect(railStopsV3('monthly', null, null, NOW, t)).toEqual([]);
  });
});

describe('the rail card height', () => {
  test('fits the longest rail: 162 for three stops', () => {
    expect(railHeightV3(3)).toBe(162);
    expect(railHeightV3(2)).toBe(114);
    expect(railHeightV3(1)).toBe(66);
    expect(railHeightV3(0)).toBe(24);
  });
});
