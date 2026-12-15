import { expect, test } from 'bun:test';

import { kv } from '@/shared/lib/storage';

import { careStreakVisible, setCareStreakVisible } from './visibility';

test('streak visibility is opt-out, persists, and is independent of the spare-day ledger', () => {
  const key = 'care-week/show-streak';
  const saved = kv.getBoolean(key);
  const ledger = kv.getString('program/freezes');
  try {
    kv.remove(key);
    expect(careStreakVisible()).toBe(true);
    setCareStreakVisible(false);
    expect(kv.getBoolean(key)).toBe(false);
    expect(careStreakVisible()).toBe(false);
    expect(kv.getString('program/freezes')).toBe(ledger);
    setCareStreakVisible(true);
    expect(careStreakVisible()).toBe(true);
  } finally {
    if (saved == null) kv.remove(key);
    else kv.set(key, saved);
  }
});
