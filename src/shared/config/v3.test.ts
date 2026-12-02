import { describe, expect, test } from 'bun:test';

import { contrast } from '@/shared/lib/color';

import { v3MaxScale, v3Motion, v3Palette, v3Pastels, v3PastelsDeep, v3Tint, v3Type } from './v3';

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

  test.each(Object.entries({ ...v3Pastels, ...Object.fromEntries(Object.entries(v3PastelsDeep).map(([name, hex]) => [`deep ${name}`, hex])) }))(
    'a giving screen: ink reads 7:1 and the violet word 4.5:1 on %s',
    (_name, tint) => {
      expect(contrast(p.ink, tint)).toBeGreaterThanOrEqual(7);
      expect(contrast(p.violet, tint)).toBeGreaterThanOrEqual(4.5);
    },
  );

  test('every pastel has its deep shade, and the tint is gone by the middle of the screen', () => {
    expect(Object.keys(v3PastelsDeep).sort()).toEqual(Object.keys(v3Pastels).sort());
    expect(v3Tint.pastelAt).toBeLessThan(v3Tint.pageAt);
    expect(v3Tint.pageAt).toBeLessThanOrEqual(0.5);
  });

  test('the primary button and a chosen answer stand off the page and the surface', () => {
    expect(contrast(p.violet, p.page)).toBeGreaterThanOrEqual(3);
    expect(contrast(p.violet, p.surface)).toBeGreaterThanOrEqual(3);
  });
});

describe('v3 motion', () => {
  const ms = v3Motion.timing;
  test('a single choice waits 600 to 900 ms, longer when the mascot answers', () => {
    expect(ms.pickAdvance).toBeGreaterThanOrEqual(600);
    expect(ms.replyAdvance).toBeLessThanOrEqual(900);
    expect(ms.pickAdvance).toBeLessThanOrEqual(ms.replyAdvance);
  });
  test('a number counts up in 600 to 800 ms, and confetti is over in about 1.2 s', () => {
    expect(ms.numberRoll).toBeGreaterThanOrEqual(600);
    expect(ms.numberRoll).toBeLessThanOrEqual(800);
    expect(ms.confetti).toBeLessThanOrEqual(1300);
  });
  test('the mascot has changed pose well before a single choice moves on', () => {
    expect(ms.rigSquash + ms.rigRise + ms.rigLand).toBeLessThan(ms.pickAdvance / 2);
  });
});

describe('v3 type', () => {
  test('nothing a person has to read is under 17, the legal links alone are 15', () => {
    const { legal, ...read } = v3Type;
    for (const [name, style] of Object.entries(read)) {
      expect(style.fontSize, name).toBeGreaterThanOrEqual(17);
    }
    expect(legal.fontSize).toBeGreaterThanOrEqual(15);
  });

  test('the display headline steps down a size, and both grow less than a title', () => {
    expect(v3Type.displaySmall.fontSize).toBeLessThan(v3Type.display.fontSize);
    expect(v3MaxScale.display).toBeLessThanOrEqual(v3MaxScale.title);
  });

  test('the bottom action area cannot outgrow the content: buttons scale least', () => {
    expect(v3MaxScale.button).toBeLessThanOrEqual(v3MaxScale.title);
    expect(v3MaxScale.title).toBeLessThanOrEqual(v3MaxScale.body);
  });
});
