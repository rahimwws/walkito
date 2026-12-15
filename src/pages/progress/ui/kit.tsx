import type { ReactNode } from 'react';
import { StyleSheet, Text, View, useWindowDimensions, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

import { colors, fonts } from '@/shared/config';
import { TITLE_SCALE } from '@/widgets/session-player';

/** Big figures stop growing here, so a number never pushes its row apart. */
export const NUMBER_SCALE = 1.7;
/** Chart labels and calendar days stop here: they sit in fixed slots. */
export const SLOT_SCALE = 1.35;
/** The page's side margin; Dawn's 22 to 24 pt gutter. */
export const GUTTER = 24;

/** From this text size a row's columns become lines of their own. */
export function useLargeText(): boolean {
  return useWindowDimensions().fontScale >= 1.35;
}

/** A hairline, for the line between groups and between rows. */
export function Rule({ style }: { style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.rule, style]} />;
}

/**
 * One group of the page: a header, then its content, set off from the group
 * above by a hairline. No box; the page is the surface.
 */
export function Section({
  title,
  children,
  first = false,
  aside,
}: {
  title: string;
  children: ReactNode;
  first?: boolean;
  aside?: ReactNode;
}) {
  return (
    <View style={[styles.section, !first && styles.sectionRuled]}>
      <View style={styles.sectionHead}>
        <Text style={styles.sectionTitle} accessibilityRole="header" maxFontSizeMultiplier={TITLE_SCALE}>
          {title}
        </Text>
        {aside}
      </View>
      {children}
    </View>
  );
}

/** Quiet metadata: 15 pt, muted. */
export function Meta({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[styles.meta, style]}>{children}</Text>;
}

const styles = StyleSheet.create({
  rule: { height: StyleSheet.hairlineWidth, backgroundColor: colors.separator },
  section: { gap: 14, paddingTop: 4, paddingBottom: 28 },
  sectionRuled: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.separator, paddingTop: 28 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  sectionTitle: { ...fonts.bold(22, -0.45), color: colors.text, flexShrink: 1 },
  meta: { ...fonts.regular(15), color: colors.text2 },
});
