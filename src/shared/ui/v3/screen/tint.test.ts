import { describe, expect, test } from 'bun:test';

import { v3Palette, v3Pastels, v3PastelsDeep, v3Tint } from '@/shared/config/v3';

import { pushLayer, settleLayers, tintGradient } from './tint';

describe('a giving screen\'s tint', () => {
  test('deep at the top, the pastel a quarter down, the page from the middle', () => {
    expect(tintGradient(v3PastelsDeep.peach, v3Pastels.peach, v3Palette.page, v3Tint)).toBe(
      `linear-gradient(to bottom, ${v3PastelsDeep.peach} 0%, ${v3Pastels.peach} 25%, ${v3Palette.page} 50%)`,
    );
  });

  test('stops out of order or out of range still make a gradient that ends on the page', () => {
    expect(tintGradient('#111111', '#222222', '#333333', { pastelAt: 0.8, pageAt: 0.585 })).toBe(
      'linear-gradient(to bottom, #111111 0%, #222222 58.5%, #333333 58.5%)',
    );
    expect(tintGradient('#111111', '#222222', '#333333', { pastelAt: -1, pageAt: 2 })).toBe(
      'linear-gradient(to bottom, #111111 0%, #222222 0%, #333333 100%)',
    );
  });

  test('a new tint goes on top, and what it covers is dropped once it is in', () => {
    const one = pushLayer([], 'peach');
    expect(one).toEqual([{ id: 1, tint: 'peach' }]);
    const two = pushLayer(one, 'sky');
    expect(two.map((layer) => layer.tint)).toEqual(['peach', 'sky']);
    expect(settleLayers(two, 2)).toEqual([{ id: 2, tint: 'sky' }]);
  });

  test('three in quick succession: the middle one arriving does not drop the newest', () => {
    const three = pushLayer(pushLayer(pushLayer([], 'peach'), 'sky'), 'mint');
    expect(settleLayers(three, 2).map((layer) => layer.tint)).toEqual(['sky', 'mint']);
    expect(settleLayers(three, 3).map((layer) => layer.tint)).toEqual(['mint']);
  });

  test('a layer already gone settles nothing', () => {
    const two = pushLayer(pushLayer([], 'peach'), 'sky');
    expect(settleLayers(settleLayers(two, 2), 1)).toEqual([{ id: 2, tint: 'sky' }]);
  });
});
