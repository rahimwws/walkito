import { expect, test } from 'bun:test';

import { available, begin, fresh, gentler, movement, playerAllowed, statusOf } from './free-rules';

const now = new Date(2026, 11, 31, 23, 59).getTime();

test('a restart keeps completed moves, cannot count a replay or skip, and spends at two thirds', () => {
  expect(statusOf(null)).toBe('old');
  expect(statusOf(fresh)).toBe('ready');
  const first = movement(begin(fresh, now), 0, 3, now);
  const resumed = begin(JSON.parse(JSON.stringify(first)), now + 1);
  expect(movement(resumed, 0, 3, now)).toBe(resumed);
  expect(available(resumed, now)).toBe(true);
  const used = movement(resumed, 2, 3, now + 2);
  expect(statusOf(used)).toBe('used');
  expect(used.finishedAt).toBe(now + 2);
  expect(begin(used, now + 3)).toBe(used);
});

test('two moves require both, and a third start is the last even without a finish', () => {
  const first = movement(begin(fresh, now), 0, 2, now);
  expect(statusOf(first)).toBe('ready');
  expect(statusOf(movement(first, 1, 2, now))).toBe('used');
  const third = begin(begin(first, now), now);
  expect(statusOf(third)).toBe('used');
  expect(available(third, now + 86400000)).toBe(false);
});

test('hurt even on an early exit grants exactly one seated session starting next local day', () => {
  const seated = gentler(begin(fresh, now), now);
  expect(statusOf(seated)).toBe('seated');
  expect(available(seated, now + 59999)).toBe(false);
  const tomorrow = now + 60000;
  expect(available(seated, tomorrow)).toBe(true);
  expect(begin(seated, now)).toBe(seated);
  expect(statusOf(gentler(begin(seated, tomorrow), tomorrow))).toBe('used');
});

test('only the authorised sample bypasses the lock, never an ordinary day one, free routine or saved run', () => {
  const input = { held: false, programme: true, looking: true, entitled: false, sample: false, lapsed: false };
  for (const bypass of [{ everyone: true }, { dayOne: true }, { free: true }, { looking: false }, { lapsed: true }]) {
    expect(playerAllowed({ ...input, ...bypass })).toBe(false);
  }
  expect(playerAllowed({ ...input, sample: true })).toBe(true);
  expect(playerAllowed({ ...input, entitled: true })).toBe(true);
  expect(playerAllowed({ ...input, programme: false, everyone: true })).toBe(true);
  expect(playerAllowed({ ...input, programme: false, dayOne: true })).toBe(true);
  expect(playerAllowed({ ...input, held: true, entitled: true, sample: true })).toBe(false);
});
