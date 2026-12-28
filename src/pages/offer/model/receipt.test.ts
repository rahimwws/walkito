import { expect, test } from 'bun:test';

import type { Plan } from '@/entities/purchase';
import { translatorFor } from '@/shared/lib/i18n';

import { receiptFor } from './receipt';

const now = new Date(2026, 11, 28, 11).getTime();
const plan: Plan = {
  product: { id: 'year', currencyCode: 'EUR', price: 42.45, display: '42,45 €' },
  period: 'annual', billingPeriod: { unit: 'year', count: 1 }, token: 'trial:year',
  intro: { kind: 'free-trial', period: { unit: 'week', count: 1 } }, isLifetime: false, isPass: false,
  priceString: '42,45 €', pricePerWeekString: null, pricePerMonthString: null,
};
const bill = (product: Plan, days?: number) => receiptFor('annual', product, now, 'ru', translatorFor('ru'), false,
  days == null ? null : at => at - days * 86400000);

test('the store’s duration sets the two dates, and the alert is optional', () => {
  const trial = bill(plan, 2);
  expect(trial.dates).toEqual(['Сегодня · 0 €', '2 января · напомним', '4 января · 42,45 €']);
  expect(trial.action).toBe('Начать бесплатную неделю');
  expect(trial.cancel).toContain('3 января');
  expect(bill(plan).dates).toEqual([trial.dates[0], trial.dates[2]]);
  expect(bill(plan, 8).dates).toEqual(bill(plan).dates);
  const longer = bill({ ...plan, intro: { kind: 'free-trial', period: { unit: 'day', count: 14 } } }, 2);
  expect(longer.action).not.toBe(trial.action);
  expect(longer.dates.slice(1)).toEqual(['9 января · напомним', '11 января · 42,45 €']);
});

test('no trial means a charge today, no promise to remind and no free week', () => {
  const full = bill({ ...plan, intro: null }, 2);
  expect(full.dates[0]).toBe('Сегодня · 42,45 €');
  expect(full.dates).toHaveLength(2);
  expect(full.cancel).toBeNull();
  expect(full.action).not.toContain('бесплатн');
});
