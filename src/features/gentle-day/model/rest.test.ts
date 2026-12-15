import { expect, test } from 'bun:test';

import { kv } from '@/shared/lib/storage';

import { chooseRest, restDay } from './rest';

test('choosing rest saves only one local date, never a session, log or resume write', () => {
  const key = 'gentle-care/rest-on';
  const stored = kv.getString(key);
  const otherKeys = () => kv.getAllKeys().filter((k) => k !== key).sort().map((k) => [k, kv.getString(k)]);
  const before = otherKeys();
  try {
    chooseRest('2026-12-15');
    chooseRest('2026-12-15');
    expect(restDay()).toBe('2026-12-15');
    chooseRest('2026-12-17');
    expect(restDay()).toBe('2026-12-17');
    expect(otherKeys()).toEqual(before);
  } finally {
    if (stored == null) kv.remove(key);
    else kv.set(key, stored);
  }
});
