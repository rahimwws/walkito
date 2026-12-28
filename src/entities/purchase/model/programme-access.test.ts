import { afterEach, expect, test } from 'bun:test';

import { kv } from '@/shared/lib/storage';

import { freeAvailable, freeSession, sampleMove, startSample } from './free-session';

afterEach(() => {
  kv.remove('programme/person');
  kv.remove('purchase/free-session');
});

test('old installs never acquire the new sample and a consumed sample cannot be reopened by another entry', () => {
  expect(freeSession()).toBe('old');
  expect(startSample()).toBe(false);
  kv.set('programme/person', JSON.stringify({ v: 4 }));
  expect(startSample()).toBe(true);
  sampleMove(0, 3);
  expect(startSample()).toBe(true);
  sampleMove(0, 3);
  expect(freeAvailable()).toBe(true);
  sampleMove(1, 3);
  expect(freeSession()).toBe('used');
  expect(startSample()).toBe(false);
  expect(freeAvailable()).toBe(false);
});
