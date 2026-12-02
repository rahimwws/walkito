import type { ReactNode } from 'react';
import { Image, StyleSheet, View, type ImageSourcePropType } from 'react-native';

import { v3Palette, v3Pastels, v3Radius, v3Shadow, v3Space } from '@/shared/config';

/**
 * The white card of the two foot checks (spec C14, C15): a butter well with
 * the photograph's cut-out in it, and her words under it. The photographs
 * carry their own violet arrow and ring, so nothing is drawn over them.
 */
export function FootCard({
  picture,
  height,
  align,
  children,
}: {
  picture: ImageSourcePropType;
  /** The picture's height in the well, which is a little taller. */
  height: number;
  align: 'center' | 'bottom';
  children: ReactNode;
}) {
  return (
    <View style={styles.card}>
      <View style={[styles.well, { height: height + (align === 'bottom' ? 4 : 0), justifyContent: align === 'bottom' ? 'flex-end' : 'center' }]}>
        <Image source={picture} style={{ width: '100%', height }} resizeMode="contain" accessible={false} accessibilityIgnoresInvertColors />
      </View>
      <View style={styles.words}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: v3Radius.card,
    borderCurve: 'continuous',
    overflow: 'hidden',
    backgroundColor: v3Palette.surface,
    boxShadow: v3Shadow.card,
  },
  well: { backgroundColor: v3Pastels.butter, alignItems: 'center' },
  words: { gap: v3Space.sm, paddingHorizontal: v3Space.lg, paddingTop: v3Space.md, paddingBottom: v3Space.md },
});
