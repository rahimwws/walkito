import { expect, test } from 'bun:test';

import { thumbnailFrame } from './thumbnail-frame';

test('keeps the full illustration when a move has no thumbnail focus', () => {
  expect(thumbnailFrame(64, 48, null)).toEqual({ width: 64, height: 48, left: 0, top: 0 });
});

test('centers the working area of the first drawing without stretching it', () => {
  const focus = { x: 0.33, y: 0.79, zoom: 3 };
  const frame = thumbnailFrame(64, 48, focus);
  expect(frame.left + frame.width * focus.x).toBeCloseTo(32);
  expect(frame.top + frame.height * focus.y).toBeCloseTo(24);
  expect(frame.width / frame.height).toBeCloseTo(4 / 3);
});

test('keeps the artwork covering the thumbnail even for feet at an edge', () => {
  for (const width of [60, 63, 64, 72]) {
    const height = Math.round(width * 0.75);
    for (const x of [0, 0.2, 1]) {
      for (const y of [0, 0.94, 1]) {
        const frame = thumbnailFrame(width, height, { x, y, zoom: 2.5 });
        expect(frame.left).toBeLessThanOrEqual(0);
        expect(frame.top).toBeLessThanOrEqual(0);
        expect(frame.left + frame.width).toBeGreaterThanOrEqual(width);
        expect(frame.top + frame.height).toBeGreaterThanOrEqual(height);
      }
    }
  }
});
