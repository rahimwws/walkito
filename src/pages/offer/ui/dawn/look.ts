import { StyleSheet } from 'react-native';

import { colors, fonts } from '@/shared/config';

/** The horizontal gutter of every Dawn screen, and the one under 740 pt. */
export const GUTTER = 24;
export const GUTTER_COMPACT = 22;

/** The Dawn offer's type: the shared title and header, 17 for what is read, 15 for what is only noted. */
export const dawnType = {
  title: { ...fonts.bold(32, -0.85), lineHeight: 38 },
  header: { ...fonts.bold(22, -0.45), lineHeight: 28 },
  option: { ...fonts.semibold(19), lineHeight: 24 },
  amount: { ...fonts.bold(22, -0.3), lineHeight: 27 },
  body: { ...fonts.regular(17), lineHeight: 24 },
  bodyStrong: { ...fonts.semibold(17), lineHeight: 24 },
  meta: { ...fonts.regular(15), lineHeight: 20 },
  metaStrong: { ...fonts.semibold(15), lineHeight: 20 },
} as const;

/** Text sizes grow with Dynamic Type; only the bar, which must leave the page its room, is capped. */
export const BAR_SCALE = 1.3;

export const dawnStyles = StyleSheet.create({
  rule: { height: StyleSheet.hairlineWidth, backgroundColor: colors.separator },
  header: { ...dawnType.header, color: colors.text },
  body: { ...dawnType.body, color: colors.text },
  soft: { ...dawnType.body, color: colors.text2 },
  meta: { ...dawnType.meta, color: colors.text2 },
});
