import { describe, expect, test } from 'bun:test';

import { foregroundSource, sourceOfUrl } from './foreground';

describe('sourceOfUrl', () => {
  test('the widget opens the root, a link has a path', () => {
    expect(sourceOfUrl('walkito:///')).toBe('widget');
    expect(sourceOfUrl('walkito://')).toBe('widget');
    expect(sourceOfUrl('exp://192.168.1.2:8081/--/')).toBe('deeplink');
    expect(sourceOfUrl('walkito://open/paywall')).toBe('deeplink');
    expect(sourceOfUrl('https://walkito.onelink.me/2L97/abc')).toBe('deeplink');
  });
});

describe('foregroundSource', () => {
  const at = 1_000_000;
  test('a tap just before or after coming forward wins', () => {
    expect(foregroundSource(at, at - 200, { at: at - 100, url: 'walkito://open/paywall' })).toBe('notification');
    expect(foregroundSource(at, at + 300, null)).toBe('notification');
  });

  test('a link without a tap is a widget or a deeplink', () => {
    expect(foregroundSource(at, null, { at: at - 100, url: 'walkito:///' })).toBe('widget');
    expect(foregroundSource(at, null, { at: at + 100, url: 'walkito://open/x' })).toBe('deeplink');
  });

  test('an old tap or link is not what brought her', () => {
    expect(foregroundSource(at, at - 60_000, { at: at - 60_000, url: 'walkito:///' })).toBe('icon');
  });

  test('nothing is the icon', () => {
    expect(foregroundSource(at, null, null)).toBe('icon');
  });
});
