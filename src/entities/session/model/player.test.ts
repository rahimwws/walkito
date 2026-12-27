import { expect, test } from 'bun:test';

import { markPlayerOpen, playerOpen } from './player';

test('only mounted players block reminder navigation, including overlapping mounts during dismissal', () => {
  expect(playerOpen()).toBe(false);
  const first = markPlayerOpen();
  const second = markPlayerOpen();
  first();
  expect(playerOpen()).toBe(true);
  second();
  expect(playerOpen()).toBe(false);
});
