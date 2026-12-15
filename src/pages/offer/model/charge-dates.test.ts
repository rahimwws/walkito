import { expect, test } from 'bun:test';

import { afterPeriod } from './plans';

test('renewals near month end use the last valid day, not the following month', () => {
  for (const [year, day] of [[2027, 28], [2028, 29]]) {
    for (const start of [29, 30, 31]) {
      const time = new Date(year, 0, start, 12, 45).getTime();
      expect(afterPeriod(time, { unit: 'month', count: 1 })).toBe(new Date(year, 1, day, 12, 45).getTime());
    }
  }
  const leapDay = new Date(2028, 1, 29, 16).getTime();
  expect(afterPeriod(leapDay, { unit: 'year', count: 1 })).toBe(new Date(2029, 1, 28, 16).getTime());
});
