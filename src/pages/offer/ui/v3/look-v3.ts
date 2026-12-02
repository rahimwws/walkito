/**
 * The v3 paywall's own values: spec E and D, as written there.
 *
 * Colours, type and sizes of the paywall in one place, so a retune is this
 * file. They are the design system's (D1): where `v3.ts` has been retuned to
 * the same values these fold into it; until then the paywall does not borrow
 * the foundation's provisional palette, which differs (a warm page, another
 * ink). Light only, in both appearances, like every v3 page.
 */
import { v3Fonts } from '@/shared/config';

export const pw = {
  page: '#F4F3F8',
  card: '#FFFFFF',
  ink: '#111114',
  inkSoft: '#55555E',
  inkFaint: '#7A7A84',
  violet: '#6D28D9',
  violetSoft: '#EFE8FD',
  onViolet: '#FFFFFF',
  track: '#E4E3EB',
  markRing: '#D2D1DB',
  disabledFill: '#E1E0E8',
  /** The lilac band: deep at the top, the tint at 60%, the page at the foot. */
  lilac: '#ECE4FE',
  lilacDeep: '#DDD0FC',
  /** The rail's line, the white pill over the band, the disc behind the mascot. */
  railLine: '#DDD0FC',
  glass: 'rgba(255,255,255,0.8)',
  disc: 'rgba(255,255,255,0.34)',
  scrim: 'rgba(17,17,20,0.42)',
  star: '#F5B700',
} as const;

export const pwBand = 'linear-gradient(to bottom, #DDD0FC 0%, #ECE4FE 60%, #F4F3F8 100%)';
export const pwFade = 'linear-gradient(to bottom, rgba(244,243,248,0) 0%, #F4F3F8 100%)';

/** Every text on the paywall is 17 or more (the legal row included, as E6 sets it). */
export const pwType = {
  eyebrow: { ...v3Fonts.semibold(17), lineHeight: 23 },
  headline: { ...v3Fonts.heavy(34, -0.5), lineHeight: 38 },
  sub: { ...v3Fonts.regular(17), lineHeight: 23 },
  pill: { ...v3Fonts.semibold(17), lineHeight: 22 },
  option: { ...v3Fonts.semibold(19), lineHeight: 24 },
  amount: { ...v3Fonts.bold(26, -0.4), lineHeight: 30 },
  fine: { ...v3Fonts.regular(17), lineHeight: 23 },
  fineStrong: { ...v3Fonts.semibold(17), lineHeight: 23 },
  railWhen: { ...v3Fonts.semibold(17), lineHeight: 20 },
  railText: { ...v3Fonts.regular(17), lineHeight: 21 },
  unit: { ...v3Fonts.regular(17), lineHeight: 22 },
  legal: { ...v3Fonts.semibold(17), lineHeight: 22 },
  section: { ...v3Fonts.semibold(22), lineHeight: 28 },
  body: { ...v3Fonts.regular(19), lineHeight: 26 },
  title: { ...v3Fonts.bold(28, -0.3), lineHeight: 34 },
  button: { ...v3Fonts.semibold(19), lineHeight: 24 },
} as const;

/** `maxFontSizeMultiplier` by role (D1, E12). */
export const pwScale = { numeral: 1.15, text: 1.4, bar: 1.3, legal: 1.2 } as const;

/** Above this text size the card's price moves under its name, the mascot leaves the head, and the page scrolls. */
export const PW_LARGE_TEXT = 1.2;

export const pwSize = {
  /** Under this many points of screen height the page is the small-screen one (E12). */
  smallHeight: 740,
  headWidth: 236,
  mascot: 112,
  rowHeight: 42,
  rowGap: 6,
  disc: 36,
  card: 68,
  pill: 40,
  button: 56,
  legalRow: 36,
  mark: 26,
  tag: 28,
} as const;

export const pwRadius = { card: 24, plan: 20, sheet: 32 } as const;
