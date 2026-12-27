import { expect, test } from 'bun:test';

import { guideLayout } from './framing';

test('a cut edge meets the card border at full, multi-zone and compact heights', () => {
  for (const [width, height] of [[362, 220], [362, 180], [335, 150]]) {
    for (const edge of ['left', 'right'] as const) {
      for (const mirrored of [false, true]) {
        const art = guideLayout(width, height, 'edges', edge, mirrored);
        const left = art.scaleX === -1 ? width - art.left - art.width : art.left;
        expect(art.mode).toBe('contain');
        expect(art.width).toBeCloseTo(height * 4 / 3);
        if ((edge === 'left') !== mirrored) expect(left).toBeCloseTo(0);
        else expect(left + art.width).toBeCloseTo(width);
      }
    }
  }
});

test('two cut edges fill the card; a complete drawing stays centered', () => {
  expect(guideLayout(362, 150, 'edges', 'both')).toEqual({ left: 0, width: 362, mode: 'cover', scaleX: 1 });
  expect(guideLayout(362, 150, 'edges', 'neither')).toEqual({ left: 0, width: 362, mode: 'contain', scaleX: 1 });
  expect(guideLayout(362, 150, 'edges')).toEqual(guideLayout(362, 150, 'contain'));
});

test('ordinary guide views retain their own fit and never overflow narrow frames', () => {
  expect(guideLayout(320, 240, 'cover', 'left')).toEqual(guideLayout(320, 240, 'cover'));
  expect(guideLayout(320, 150, 'contain', 'both')).toEqual(guideLayout(320, 150, 'contain'));
  expect(guideLayout(240, 200, 'edges', 'right')).toEqual(guideLayout(240, 200, 'contain'));
});
