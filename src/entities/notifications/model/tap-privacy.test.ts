import { expect, test } from 'bun:test';

import { notificationOpenOf } from './tapped';

test('tap telemetry never repeats health-specific plan reasons or arbitrary payload values', () => {
  for (const notification of ['flare', 'load', 'gait', 'plan', 'unrecognized']) {
    expect(notificationOpenOf({ kind: 'plan-notification', notification, reason: 'free text' })).toEqual({
      type: 'plan-notification',
    });
  }
  expect(notificationOpenOf({ kind: 'plan-notification', notification: 'trial', reason: 'free text' })).toEqual({
    type: 'plan-notification', plan: 'trial',
  });
});
