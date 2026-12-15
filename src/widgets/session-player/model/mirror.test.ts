import { expect, test } from 'bun:test';

import { mirroredFor } from './mirror';

test('step artwork follows the working leg, not the direction the person faces', () => {
  expect(mirroredFor('right', 'right')).toBe(false);
  expect(mirroredFor('left', 'right')).toBe(true);
  expect(mirroredFor('right', 'left')).toBe(true);
  expect(mirroredFor('left', 'left')).toBe(false);
  for (const side of ['both', null, undefined] as const) {
    expect(mirroredFor(side, 'left')).toBe(false);
    expect(mirroredFor(side, 'right')).toBe(false);
  }
});

test('bilateral and non-sided artwork does not jump at a side change', () => {
  for (const drawn of ['both', 'none'] as const) {
    expect(mirroredFor('left', drawn)).toBe(false);
    expect(mirroredFor('right', drawn)).toBe(false);
  }
});

test('a two-foot setup stays put when the working frames switch sides', () => {
  const poses = ['both', 'right', 'right'] as const;
  expect(poses.map((drawn) => mirroredFor('left', drawn))).toEqual([false, true, true]);
  expect(poses.map((drawn) => mirroredFor('right', drawn))).toEqual([false, false, false]);
  expect(poses.map((drawn) => mirroredFor('both', drawn))).toEqual([false, false, false]);
});
