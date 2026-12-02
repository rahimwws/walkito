/**
 * Onboarding v3 and its paywall: light only, pastel, drawn in fixed values.
 *
 * Like the classic pages, v3 does not follow the tokens: every colour here is
 * the same hex in both appearances, and the pages hold the appearance light
 * while they are up (`useHoldLight`). Everything a v3 screen or kit piece
 * needs to look the way it does is a named constant in this file, so a retune
 * of the look is this file and nothing else.
 *
 * PROVISIONAL: the values are the foundation's, until the design spec fixes
 * them. Change them here; `v3.test.ts` holds the text colours to 4.5:1 on the
 * surfaces they are allowed on.
 *
 * No React Native or Reanimated import: the test loads this file under bun.
 * Easing curves are therefore kept as bezier control points, and the kit
 * makes the curve (`Easing.bezier(...v3Motion.easing.settle)`).
 */
import { classicFaces, classicFonts } from './classic-fonts';

export const v3Palette = {
  /** The page: a warm off-white. */
  page: '#FFF9F2',
  /** Cards and answer rows. */
  surface: '#FFFFFF',
  /** Text, and anything drawn as strongly as text. */
  ink: '#1F1B2E',
  /** Secondary text. On the page, the white surface and the soft violet
   * only: on a pastel it falls under 4.5:1, so text there is `ink`. */
  inkMuted: '#6B6680',
  /** The brand violet: the primary button, the chosen answer, progress. */
  violet: '#6D28D9',
  /** The violet pressed, and the lip of anything filled with it. */
  violetDeep: '#5B21B6',
  /** A chosen answer's wash, the secondary button. */
  violetSoft: '#EDE7FF',
  /** Labels on the violet. */
  onViolet: '#FFFFFF',
  /** The line round a card that is not chosen, and the progress track. */
  line: '#EFE6DA',
  track: '#F1E8DD',
  /** A disabled button's fill and its label. */
  disabled: '#E9E4EE',
  onDisabled: '#645F79',
} as const;

/** The pastels: a card's or a lead tile's tint. Text on any of them is `ink`. */
export const v3Pastels = {
  peach: '#FFE3D3',
  butter: '#FFF1C2',
  mint: '#D9F5E5',
  sky: '#DDEEFF',
  lilac: '#EADFFF',
  rose: '#FFDDE8',
} as const;

export type V3Pastel = keyof typeof v3Pastels;

/** The pastels in the order a list hands them out, one per row. */
export const V3_PASTEL_ORDER: readonly V3Pastel[] = ['peach', 'butter', 'mint', 'sky', 'lilac', 'rose'];

/**
 * SF Pro Rounded on iOS (the system's own rounded design, through the same
 * faces the classic pages use, with iOS's size tracking taken back out),
 * Roboto on Android. `v3Fonts.bold(28, -0.4)` is a face at a size.
 */
export const v3Fonts = classicFonts;
export const v3Faces = classicFaces;

/**
 * The type scale. Nothing a person has to read is under 17: a badge, the
 * price terms and the renewal wording included. The one exception is
 * `legal`, the three links under a purchase button.
 *
 * `maxScale` caps Dynamic Type per role (`maxFontSizeMultiplier`): answers
 * and body text grow to twice their size and the screen scrolls; a title
 * grows less, so it does not push the answers off the first screenful; a
 * button's label and the header stay near their size, so the bottom action
 * area never grows over the content.
 */
export const v3Type = {
  display: { ...v3Fonts.heavy(34, -0.6), lineHeight: 40 },
  title: { ...v3Fonts.heavy(28, -0.4), lineHeight: 34 },
  heading: { ...v3Fonts.bold(22, -0.2), lineHeight: 28 },
  body: { ...v3Fonts.regular(19), lineHeight: 26 },
  bodyStrong: { ...v3Fonts.semibold(19), lineHeight: 26 },
  label: { ...v3Fonts.semibold(17), lineHeight: 22 },
  caption: { ...v3Fonts.regular(17), lineHeight: 22 },
  button: v3Fonts.bold(19, -0.1),
  /** The amount billed on a plan: the largest figure on its card. */
  price: { ...v3Fonts.heavy(24, -0.4), lineHeight: 30 },
  /** Terms of use, Privacy policy and Restore purchases, and nothing else:
   * 15, never smaller, and never grown past `v3MaxScale.button`. */
  legal: { ...v3Fonts.medium(15), lineHeight: 20 },
} as const;

export const v3MaxScale = {
  title: 1.5,
  body: 2,
  button: 1.3,
  chrome: 1.3,
} as const;

export const v3Radius = {
  /** Fully round: buttons, chips, the progress bar. */
  pill: 999,
  card: 24,
  option: 20,
  tile: 14,
  check: 12,
} as const;

export const v3Space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  /** The page's side padding. */
  gutter: 20,
} as const;

export const v3Size = {
  buttonHeight: 58,
  buttonHeightSmall: 48,
  /** A touch target's least side. */
  target: 44,
  optionMinHeight: 64,
  optionLead: 32,
  optionTile: 48,
  check: 26,
  progressHeight: 8,
  headerHeight: 44,
  /** The fade over the bottom of the scrolling body, above the actions. */
  fade: 28,
  line: 2,
} as const;

/**
 * Motion presets. Springs are Reanimated `withSpring` configs; timings are
 * milliseconds; easings are bezier control points. Every piece of the kit
 * turns its moves into fades under Reduce Motion.
 */
export const v3Motion = {
  spring: {
    /** A press let go, a card settling. */
    press: { mass: 0.6, damping: 14, stiffness: 320 },
    /** A chosen answer: its border, wash and check. */
    select: { mass: 0.7, damping: 13, stiffness: 260 },
    /** A check or a badge popping in. */
    pop: { mass: 0.6, damping: 10, stiffness: 300 },
  },
  /** How far a button and a card sink under a finger. */
  pressScale: { button: 0.97, card: 0.985 },
  timing: {
    pressIn: 90,
    select: 160,
    /** One question leaving, the next arriving, and how far they slide. */
    stepExit: 130,
    stepEnter: 240,
    stepSlide: 28,
    /** The same change under Reduce Motion: a plain fade, out and then in. */
    stepFade: 120,
    progress: 420,
    fade: 200,
  },
  easing: {
    /** Quick off the mark, slow into place, never past it. */
    settle: [0.23, 1, 0.32, 1],
    exit: [0.55, 0.085, 0.68, 0.53],
  },
} as const;
