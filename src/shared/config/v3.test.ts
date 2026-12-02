import { describe, expect, test } from 'bun:test';

import { contrast } from '@/shared/lib/color';

import { v3MaxScale, v3Palette, v3Pastels, v3Type } from './v3';

/**
 * v3 is light only and drawn in fixed values, so its contrast is checked once
 * here: every text colour against every surface it is allowed to sit on.
 */
describe('v3 palette', () => {
  const p = v3Palette;
  const pastels = Object.entries(v3Pastels);

  test.each([
    ['the page', p.page],
    ['the surface', p.surface],
    ['the soft violet', p.violetSoft],
    ...pastels.map(([name, hex]) => [name, hex] as [string, string]),
  ])('ink reads 7:1 on %s', (_name, surface) => {
    expect(contrast(p.ink, surface)).toBeGreaterThanOrEqual(7);
  });

  test.each([
    ['the page', p.page],
    ['the surface', p.surface],
    ['the soft violet', p.violetSoft],
  ])('muted ink reads 4.5:1 on %s, the only surfaces it is used on', (_name, surface) => {
    expect(contrast(p.inkMuted, surface)).toBeGreaterThanOrEqual(4.5);
  });

  test.each([
    ['the page', p.page],
    ['the surface', p.surface],
    ['the soft violet', p.violetSoft],
  ])('violet text reads 4.5:1 on %s', (_name, surface) => {
    expect(contrast(p.violet, surface)).toBeGreaterThanOrEqual(4.5);
  });

  test('the violet carries its label, pressed too', () => {
    expect(contrast(p.onViolet, p.violet)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(p.onViolet, p.violetDeep)).toBeGreaterThanOrEqual(4.5);
  });

  test('a disabled button can still be read', () => {
    expect(contrast(p.onDisabled, p.disabled)).toBeGreaterThanOrEqual(4.5);
  });

  test('the primary button and a chosen answer stand off the page and the surface', () => {
    expect(contrast(p.violet, p.page)).toBeGreaterThanOrEqual(3);
    expect(contrast(p.violet, p.surface)).toBeGreaterThanOrEqual(3);
  });
});

describe('v3 type', () => {
  test('nothing a person has to read is under 17', () => {
    const { small, fine, ...read } = v3Type;
    for (const [name, style] of Object.entries(read)) {
      expect(style.fontSize, name).toBeGreaterThanOrEqual(17);
    }
    // Chrome and the renewal terms only, and never smaller than the app's
    // smallest chrome.
    expect(small.fontSize).toBeGreaterThanOrEqual(13);
    expect(fine.fontSize).toBeGreaterThanOrEqual(13);
  });

  test('the bottom action area cannot outgrow the content: buttons scale least', () => {
    expect(v3MaxScale.button).toBeLessThanOrEqual(v3MaxScale.title);
    expect(v3MaxScale.title).toBeLessThanOrEqual(v3MaxScale.body);
  });
});
