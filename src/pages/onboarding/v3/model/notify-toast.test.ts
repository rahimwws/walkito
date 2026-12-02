import { describe, expect, test } from 'bun:test';

import { queueNotifyToast, takeNotifyToast } from './notify-toast';

describe('the toast after the notification answer', () => {
  test('it is taken once', () => {
    queueNotifyToast('granted');
    expect(takeNotifyToast()).toBe('granted');
    expect(takeNotifyToast()).toBeNull();
  });

  test('a later answer replaces an earlier one that nobody took', () => {
    queueNotifyToast('declined');
    queueNotifyToast('granted');
    expect(takeNotifyToast()).toBe('granted');
  });

  test('none was filed: none to take', () => {
    expect(takeNotifyToast()).toBeNull();
  });
});
