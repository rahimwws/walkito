import { expect, test } from 'bun:test';

import { kv } from '@/shared/lib/storage';

import { dailyFeelings, feelings, rateRelief } from './feelings';

test('Progress uses the last finish that day, not an average or an empty day', () => {
  expect(dailyFeelings([
    { date: '2026-12-16', at: 3, feeling: 'same' },
    { date: '2026-12-14', at: 1, feeling: 'worse' },
    { date: '2026-12-16', at: 2, feeling: 'better' },
  ])).toEqual([{ date: '2026-12-14', feeling: 'worse' }, { date: '2026-12-16', feeling: 'same' }]);
});

test('repeat submission updates one local rating; deleting storage also clears the cached data', () => {
  const key = 'relief/feelings';
  const saved = kv.getString(key);
  try {
    rateRelief('better', '2026-12-16', 45, ['foot_roll']);
    rateRelief('same', '2026-12-16', 45, ['foot_roll']);
    expect(feelings().filter((item) => item.at === 45)).toEqual([
      { date: '2026-12-16', at: 45, feeling: 'same', exercises: ['foot_roll'] },
    ]);
    kv.remove(key);
    expect(feelings()).toEqual([]);
  } finally {
    if (saved != null) kv.set(key, saved);
    else kv.remove(key);
  }
});
