import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import type { ReactNode } from 'react';

import { v3MaxScale, v3Palette, v3Pastels, v3Radius, v3Shadow, v3Size, v3Space, v3Type } from '@/shared/config';

export type V3StatCardProps = {
  /** The drawing or photograph over the figure: a well `v3Size.statPicture` tall, clipped to the card. */
  picture?: ReactNode;
  /** The figure the card is about, as written ("1 in 10"); to have it count up, hand over what `useV3NumberRoll` makes. A card that is one claim has none. */
  figure?: string;
  /** The picture well's height, `v3Size.statPicture` by default. */
  pictureHeight?: number;
  /** The sentence in semibold, for a claim that is the card's whole point. */
  strong?: boolean;
  /** Tighter words under the picture: a card that is a picture and one sentence. */
  compact?: boolean;
  /** What the figure is about, in a sentence or two. */
  body: string;
  /** Where it comes from, on a chip: "Journal of Foot and Ankle Research". */
  source?: string;
  /** The link to it ("Read the study"); with `onSource`. */
  sourceLink?: string;
  onSource?: () => void;
  style?: StyleProp<ViewStyle>;
};

/**
 * A fact with its proof: a picture, the figure large, one or two sentences,
 * and where it is from, with a link to read it. The card floats on a tint,
 * so it carries the card shadow and is white (the mascot never stands on it).
 * The link is a 44 pt target.
 */
export function V3StatCard({ picture, figure, pictureHeight, strong = false, compact = false, body, source, sourceLink, onSource, style }: V3StatCardProps) {
  return (
    <View style={[styles.card, style]}>
      {picture != null && <View style={[styles.picture, pictureHeight != null && { height: pictureHeight }]}>{picture}</View>}
      <View style={[styles.copy, compact && styles.compact]}>
        {figure != null && (
          <Text style={styles.figure} maxFontSizeMultiplier={v3MaxScale.display}>
            {figure}
          </Text>
        )}
        <Text style={[styles.body, strong && styles.strong]} maxFontSizeMultiplier={v3MaxScale.body}>
          {body}
        </Text>
        {(source != null || sourceLink != null) && (
          <View style={styles.source}>
            {source != null && (
              <View style={styles.chip}>
                <Text style={styles.chipText} maxFontSizeMultiplier={v3MaxScale.button}>
                  {source}
                </Text>
              </View>
            )}
            {sourceLink != null && onSource != null && (
              <Pressable accessibilityRole="link" onPress={onSource} hitSlop={v3Space.sm} style={styles.link}>
                <Text style={styles.linkText} maxFontSizeMultiplier={v3MaxScale.button}>
                  {sourceLink}
                </Text>
              </Pressable>
            )}
          </View>
        )}
      </View>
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
  picture: { height: v3Size.statPicture, alignItems: 'center', justifyContent: 'center', backgroundColor: v3Pastels.butter },
  copy: { gap: v3Space.sm, padding: v3Space.xl },
  compact: { gap: v3Space.xs, paddingHorizontal: v3Space.lg + 4, paddingTop: v3Space.md + 2, paddingBottom: v3Space.sm },
  figure: { ...v3Type.cardNumber, color: v3Palette.ink },
  body: { ...v3Type.body, color: v3Palette.ink },
  strong: { ...v3Type.bodyStrong },
  source: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: v3Space.md, marginTop: v3Space.xs },
  chip: { minHeight: v3Size.chipHeight - v3Space.md, justifyContent: 'center', paddingHorizontal: v3Space.md, borderRadius: v3Radius.pill, backgroundColor: v3Palette.violetSoft },
  chipText: { ...v3Type.label, color: v3Palette.violet },
  link: { minHeight: v3Size.target, justifyContent: 'center' },
  linkText: { ...v3Type.label, color: v3Palette.violet, textDecorationLine: 'underline' },
});
