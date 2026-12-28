import { expect, test } from 'bun:test';

import { activate, afterFeedback, afterSheet, reconcile, sendAt, shouldNotify, valid } from './selling';

const now = new Date(2026, 11, 31, 13).getTime();
const end = new Date(2027, 0, 1, 21).getTime();
const consent = { consent: true, eligible: true, paid: false, held: false, viewed: true };

test('a notification needs express permission, a real available discount, and an unpaid, safe viewer', () => {
  expect(shouldNotify({}, consent)).toBe(true);
  for (const key of Object.keys(consent) as (keyof typeof consent)[]) {
    expect(shouldNotify({}, { ...consent, [key]: !consent[key] })).toBe(false);
  }
  for (const state of [{ sent: true }, { quiet: true }, activate({}, now)]) {
    expect(shouldNotify(state, consent)).toBe(false);
  }
});

test('one minute out, postponed on return, quiet overnight; killed app reconciles from delivery time', () => {
  const scheduled = sendAt(now);
  expect(scheduled).toBe(now + 60000);
  expect(reconcile({ scheduled }, scheduled - 1).deadline).toBeUndefined();
  expect(sendAt(now + 30000)).toBe(scheduled + 30000);
  expect(sendAt(new Date(2026, 11, 31, 23).getTime())).toBe(new Date(2027, 0, 1, 9).getTime());
  const sent = reconcile({ scheduled }, end + 100);
  expect(sent.deadline).toBe(end);
  expect(shouldNotify(sent, consent)).toBe(false);
  expect(valid(sent, end)).toBe(false);
});

test('a discount never restarts; hiding the line does not change the offer or the deadline', () => {
  const opened = activate({ scheduled: now + 60000 }, now);
  expect(opened.scheduled).toBeUndefined();
  expect(opened.deadline).toBe(end);
  expect(valid({ ...opened, hidden: true }, end - 1)).toBe(true);
  expect(valid({ ...opened, quiet: true }, now)).toBe(false);
  expect(valid(activate(opened, end), end)).toBe(false);
});

test('each cancellation answer has one destination, never another payment question', () => {
  const options = { free: true, kept: false, discount: true, lifetime: true };
  expect(afterSheet('price', options)).toBe('price');
  expect(afterSheet('price', { ...options, discount: false })).toBe('dates');
  expect(afterSheet('subscription', options)).toBe('once');
  expect(afterSheet('charge', options)).toBe('dates');
  expect(afterSheet('try', options)).toBe('free');
  expect(afterSheet('try', { ...options, free: false })).toBeNull();
  expect(afterSheet('other', options)).toBe('keep');
  expect(afterSheet('other', { ...options, kept: true })).toBeNull();
});

test('early exit, pain and completion remain distinct', () => {
  expect(afterFeedback('hurt')).toBe('softer');
  expect(afterFeedback('time')).toBeNull();
  expect(afterFeedback('boring')).toBe('next');
  for (const answer of ['easy', 'right', 'hard'] as const) expect(afterFeedback(answer)).toBe('done');
});
