import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useEffect, type ReactNode } from 'react';
import { Image, Pressable, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';
import Animated, {
  ReduceMotion,
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { v3MaxScale, v3Motion, v3Palette, v3Pastels, v3Radius, v3Size, v3Space, v3Type, type V3Pastel } from '@/shared/config';
import { FluentIcon, type FluentName } from '@/shared/ui/fluent-icon';

export type V3OptionCardProps = {
  label: string;
  /** A second line, for an answer that needs a qualifier. */
  caption?: string;
  /** What leads the row. One of: a Fluent emoji by name, a picture, or a node
   * of the caller's own (a mascot, a glyph). */
  emoji?: FluentName;
  image?: ImageSourcePropType;
  lead?: ReactNode;
  /** A pastel tile behind the lead. */
  tone?: V3Pastel;
  selected: boolean;
  /** One of any number: a check box. Otherwise one of several: a radio. */
  multi?: boolean;
  onPress: () => void;
  disabled?: boolean;
  /** A pill over the label ("Recommended"). */
  badge?: string;
  testID?: string;
};

/**
 * One answer of a question, as a row: its lead, its words, and a mark that
 * says whether it is chosen. Choosing it springs the border and the wash to
 * the violet and pops the check in; the emoji keeps its own colours.
 *
 * The words grow with Dynamic Type to twice their size and wrap, and the row
 * grows with them. The mark is a radio or a check box by shape as well as by
 * colour, and the row reads as one to a screen reader.
 */
export function V3OptionCard({
  label,
  caption,
  emoji,
  image,
  lead,
  tone,
  selected,
  multi = false,
  onPress,
  disabled = false,
  badge,
  testID,
}: V3OptionCardProps) {
  const reduceMotion = useReducedMotion();
  const on = useSharedValue(selected ? 1 : 0);
  const pressed = useSharedValue(0);

  useEffect(() => {
    on.value = reduceMotion
      ? withTiming(selected ? 1 : 0, { duration: v3Motion.timing.select, reduceMotion: ReduceMotion.Never })
      : withSpring(selected ? 1 : 0, { ...v3Motion.spring.select, reduceMotion: ReduceMotion.Never });
  }, [selected, on, reduceMotion]);

  const face = useAnimatedStyle(() => {
    const at = Math.min(Math.max(on.value, 0), 1);
    return {
      backgroundColor: interpolateColor(at, [0, 1], [v3Palette.surface, v3Palette.violetSoft]),
      borderColor: interpolateColor(at, [0, 1], [v3Palette.line, v3Palette.violet]),
      transform: reduceMotion ? [] : [{ scale: 1 - pressed.value * (1 - v3Motion.pressScale.card) }],
    };
  });
  const mark = useAnimatedStyle(() => {
    const at = Math.min(Math.max(on.value, 0), 1);
    return {
      backgroundColor: interpolateColor(at, [0, 1], [v3Palette.surface, v3Palette.violet]),
      borderColor: interpolateColor(at, [0, 1], [v3Palette.line, v3Palette.violet]),
    };
  });
  // The spring is let past 1 here, so the tick lands with a small pop.
  const tick = useAnimatedStyle(() => ({
    opacity: Math.min(Math.max(on.value, 0), 1),
    transform: [{ scale: reduceMotion ? 1 : 0.4 + 0.6 * on.value }],
  }));

  const leading =
    lead ??
    (emoji != null ? (
      <FluentIcon name={emoji} size={v3Size.optionLead} />
    ) : image != null ? (
      <Image source={image} style={styles.image} />
    ) : null);

  return (
    <Pressable
      testID={testID}
      accessibilityRole={multi ? 'checkbox' : 'radio'}
      accessibilityLabel={[label, caption, badge].filter((part) => part != null && part !== '').join(', ')}
      accessibilityState={{ checked: selected, disabled }}
      disabled={disabled}
      onPressIn={() => {
        pressed.value = withTiming(1, { duration: v3Motion.timing.pressIn, reduceMotion: ReduceMotion.Never });
      }}
      onPressOut={() => {
        pressed.value = withSpring(0, { ...v3Motion.spring.press, reduceMotion: ReduceMotion.Never });
      }}
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}>
      <Animated.View style={[styles.card, disabled && styles.disabled, face]}>
        {leading != null && (
          <View style={[styles.lead, tone != null && { backgroundColor: v3Pastels[tone] }]}>{leading}</View>
        )}
        <View style={styles.words}>
          {badge != null && badge !== '' && (
            <View style={styles.badge}>
              <Text style={styles.badgeText} numberOfLines={1} maxFontSizeMultiplier={v3MaxScale.chrome}>
                {badge}
              </Text>
            </View>
          )}
          <Text style={styles.label} maxFontSizeMultiplier={v3MaxScale.body}>
            {label}
          </Text>
          {caption != null && caption !== '' && (
            <Text style={styles.caption} maxFontSizeMultiplier={v3MaxScale.body}>
              {caption}
            </Text>
          )}
        </View>
        <Animated.View style={[styles.mark, multi ? styles.box : styles.radio, mark]}>
          <Animated.View style={tick}>
            <HugeiconsIcon icon={Tick02Icon} size={18} color={v3Palette.onViolet} strokeWidth={2.6} />
          </Animated.View>
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: v3Size.optionMinHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: v3Space.md,
    paddingVertical: v3Space.md,
    paddingHorizontal: v3Space.lg,
    borderRadius: v3Radius.option,
    borderCurve: 'continuous',
    borderWidth: v3Size.line,
  },
  disabled: { opacity: 0.5 },
  lead: {
    width: v3Size.optionTile,
    height: v3Size.optionTile,
    borderRadius: v3Radius.tile,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: { width: v3Size.optionTile, height: v3Size.optionTile, borderRadius: v3Radius.tile },
  words: { flex: 1, gap: 2 },
  label: { ...v3Type.bodyStrong, color: v3Palette.ink },
  caption: { ...v3Type.caption, color: v3Palette.inkMuted },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: v3Space.sm,
    paddingVertical: 2,
    borderRadius: v3Radius.pill,
    backgroundColor: v3Palette.violet,
    marginBottom: 2,
  },
  badgeText: { ...v3Type.small, color: v3Palette.onViolet },
  mark: {
    width: v3Size.check,
    height: v3Size.check,
    borderWidth: v3Size.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radio: { borderRadius: v3Size.check / 2 },
  box: { borderRadius: 8, borderCurve: 'continuous' },
});
