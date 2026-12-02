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
  /** The empty radio, checkbox and stamp slot, drawn 2 pt. Not for reading. */
  markRing: '#D2D1DB',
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
 * Each pastel's deeper shade: the top of a giving screen's gradient, and the
 * disc the mascot stands in. The mascot is white, so it is never drawn on the
 * white surface: on a tint or in a disc, where its ink outline carries it.
 * Text on a deep tint is `ink` or the violet, never the muted ink.
 */
export const v3PastelsDeep: Readonly<Record<V3Pastel, string>> = {
  peach: '#FFD8BF',
  butter: '#FFE9A6',
  mint: '#C9EDD6',
  sky: '#CCDDFC',
  lilac: '#DDD0FC',
  rose: '#FFC9D9',
};

/**
 * A giving screen's tint (`V3Screen tint`): the deep shade at the top, the
 * pastel at `pastelAt` of the height, the page colour from `pageAt` down.
 * An asking screen has none.
 */
export const v3Tint = { pastelAt: 0.25, pageAt: 0.5 } as const;

/** Confetti and other small shapes. Never text, and never behind text. */
export const v3Vivid = ['#FF8A3D', '#3B82F6', '#2FB566', '#F5B700', '#8B5CF6'] as const;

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
  /** A giving screen's headline (`V3Display`): three lines at most, and
   * `displaySmall` when it would take a fourth. */
  display: { ...v3Fonts.heavy(40, -0.5), lineHeight: 44 },
  displaySmall: { ...v3Fonts.heavy(34, -0.4), lineHeight: 38 },
  title: { ...v3Fonts.heavy(28, -0.4), lineHeight: 34 },
  heading: { ...v3Fonts.bold(22, -0.2), lineHeight: 28 },
  body: { ...v3Fonts.regular(19), lineHeight: 26 },
  bodyStrong: { ...v3Fonts.semibold(19), lineHeight: 26 },
  label: { ...v3Fonts.semibold(17), lineHeight: 22 },
  caption: { ...v3Fonts.regular(17), lineHeight: 22 },
  button: v3Fonts.bold(19, -0.1),
  /** What the mascot says. */
  bubble: { ...v3Fonts.bold(22, -0.2), lineHeight: 28 },
  /** The one number a screen is about: the morning score. */
  numeral: { ...v3Fonts.bold(96, -2), lineHeight: 100 },
  /** The figure a card leads with. */
  cardNumber: { ...v3Fonts.bold(40, -0.5), lineHeight: 42 },
  /** The amount billed on a plan: the largest figure on its card. */
  price: { ...v3Fonts.heavy(24, -0.4), lineHeight: 30 },
  /** Terms of use, Privacy policy and Restore purchases, and nothing else:
   * 15, never smaller, and never grown past `v3MaxScale.button`. */
  legal: { ...v3Fonts.medium(15), lineHeight: 20 },
} as const;

export const v3MaxScale = {
  /** The display headline is already a fifth of the screen. */
  display: 1.15,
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
  bubble: 20,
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
  /** The mascot beside a question, and as the hero of a giving screen. */
  mascotAsk: 116,
  mascotHero: 220,
  /** The speech bubble's tail: a square turned through 45 degrees. */
  bubbleTail: 14,
  scaleTrack: 12,
  scaleThumb: 44,
  chipHeight: 48,
  ringSize: 132,
  ringStroke: 12,
  /** The picture over a stat card's headline. */
  statPicture: 140,
  /** The app's icon on the mock notification, and how far the banner drops. */
  bannerIcon: 44,
  bannerRise: 24,
  /** A card behind a card (the banners to come, the statements to come):
   * this much narrower each side and this much lower, per card back. */
  stackInset: 14,
  stackDrop: 11,
  /** The picture well at the top of a statement card. */
  statementPicture: 168,
  /** A stamp slot on the plan card, and the drawing in it. */
  stamp: 34,
  stampIcon: 20,
  confettiPieces: 40,
  /** A piece of confetti, before its own share of chance. */
  confettiPiece: 8,
} as const;

/**
 * Shadows, as `boxShadow`. `card` for a card that floats on a tint (a stat
 * card, the banner, a statement), `small` for the bubble, `thumb` for the
 * scale's thumb. Answer rows on the page have none.
 */
export const v3Shadow = {
  card: '0px 8px 24px rgba(40, 30, 80, 0.10)',
  small: '0px 2px 8px rgba(40, 30, 80, 0.08)',
  thumb: '0px 4px 10px rgba(40, 30, 80, 0.18)',
} as const;

/**
 * A stamp (the plan card's slot, the header's node): a chapter earned. The
 * halo is the violet at 16%; a stamp landing comes down from `from`, settles
 * at `rest` and tilts to its own angle; the halo grows once and fades.
 */
export const v3Stamp = {
  halo: 'rgba(109, 40, 217, 0.16)',
  haloWidth: 7,
  from: { scale: 2.2, turn: -28 },
  rest: 1.3,
  /** The hand-set tilts, slot by slot: the second and fourth lean the other way. */
  tilts: [-10, 8, -10, 8],
  haloFrom: 0.8,
  haloTo: 1.9,
  haloMs: 500,
  /** The empty slot's drawing, and a stamp not yet earned in the header. */
  unearnedOpacity: 0.28,
  /** A chapter's stamp lands this long after its screen arrives, so the bar has filled. */
  landAfter: 420,
  /** The progress header's path (spec D3): bars and nodes alternating, over a tint. */
  path: {
    bar: 6,
    node: 30,
    nodeAir: 3,
    nodeIcon: 18,
    nodeTurn: -8,
    nodeLift: 1.28,
    nodeHalo: 6,
    /** The bar's track and a node not yet earned: white at 80%, to read on every tint. */
    idle: 'rgba(255, 255, 255, 0.8)',
    /** The back button's disc: white at 75%. */
    backDisc: 'rgba(255, 255, 255, 0.75)',
    backSize: 40,
  },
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
    /** The chosen chip's pill sliding under its label. */
    chip: { mass: 0.7, damping: 16, stiffness: 240 },
    /** Something arriving and coming to rest, with no overshoot to speak of:
     * the banner, a statement card. */
    settle: { mass: 1, damping: 22, stiffness: 180 },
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
    /** A giving screen's tint arriving, and leaving. */
    tint: 240,
    /** The mascot changing pose: down, the new pose swapped in at the bottom,
     * up past level, and back. Under Reduce Motion, `rigFade` in all. */
    rigSquash: 90,
    rigRise: 100,
    rigLand: 80,
    rigFade: 150,
    /** The bubble's words changing in place. */
    bubbleOut: 110,
    bubbleIn: 180,
    /** A single choice moves on by itself: this long after the tap, so the
     * chosen state is seen, and longer when the mascot answers in words. */
    pickAdvance: 600,
    replyAdvance: 900,
    /** A number counting up, and a ring following its progress. */
    numberRoll: 700,
    ring: 600,
    /** Confetti: once, and gone. */
    confetti: 1200,
    /** A statement card leaving to the side of its answer, the next arriving. */
    cardExit: 220,
    cardEnter: 260,
    /** The banners behind the mock notification fan out this long after it lands. */
    bannerFan: 80,
    /** The scale's thumb stepping to the next number. */
    scaleStep: 90,
  },
  easing: {
    /** Quick off the mark, slow into place, never past it. */
    settle: [0.23, 1, 0.32, 1],
    exit: [0.55, 0.085, 0.68, 0.53],
  },
} as const;
