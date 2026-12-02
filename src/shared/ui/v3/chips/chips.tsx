import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { ReduceMotion, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { v3MaxScale, v3Motion, v3Palette, v3Radius, v3Size, v3Space, v3Type } from '@/shared/config';

import { chipOffset, chipWidth } from './offset';

const PAD = v3Space.xs;

export type V3ChipOption = {
  value: string;
  label: string;
  accessibilityLabel?: string;
};

export type V3ChipsProps = {
  /** Two to four short answers: they share one row. */
  options: readonly V3ChipOption[];
  /** Null while nothing is chosen: no pill. */
  value: string | null;
  onChange: (value: string) => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

/**
 * One of a few short answers, in a row: a pill slides under the chosen one.
 * For a pick that is a number or a word (3 / 5 / 7 days), where a card each
 * would be a screen of its own.
 *
 * Under Reduce Motion the pill is under the new chip at once.
 */
export function V3Chips({ options, value, onChange, accessibilityLabel, style }: V3ChipsProps) {
  const [width, setWidth] = useState(0);
  const index = options.findIndex((option) => option.value === value);
  const x = useSharedValue(chipOffset(Math.max(index, 0), width, options.length, PAD));
  const shown = useSharedValue(index >= 0 ? 1 : 0);

  useEffect(() => {
    shown.value = withTiming(index >= 0 ? 1 : 0, { duration: v3Motion.timing.select, reduceMotion: ReduceMotion.System });
    if (index < 0) return;
    x.value = withSpring(chipOffset(index, width, options.length, PAD), { ...v3Motion.spring.chip, reduceMotion: ReduceMotion.System });
  }, [index, width, options.length, x, shown]);

  const pill = useAnimatedStyle(() => ({ opacity: shown.value, transform: [{ translateX: x.value }] }));

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={[styles.row, style]}>
      <Animated.View style={[styles.pill, { width: chipWidth(width, options.length, PAD) }, pill]} />
      {options.map((option) => {
        const on = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            accessibilityLabel={option.accessibilityLabel ?? option.label}
            onPress={() => {
              if (on) return;
              void Haptics.selectionAsync();
              onChange(option.value);
            }}
            style={styles.chip}>
            <Text style={[styles.label, on && styles.labelOn]} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={v3MaxScale.chrome}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    padding: PAD,
    borderRadius: v3Radius.pill,
    borderWidth: v3Size.line,
    borderColor: v3Palette.line,
    backgroundColor: v3Palette.surface,
  },
  pill: {
    position: 'absolute',
    top: PAD,
    bottom: PAD,
    left: 0,
    borderRadius: v3Radius.pill,
    backgroundColor: v3Palette.violet,
  },
  chip: { flex: 1, minHeight: v3Size.chipHeight, alignItems: 'center', justifyContent: 'center', paddingHorizontal: v3Space.sm },
  label: { ...v3Type.label, color: v3Palette.ink },
  labelOn: { color: v3Palette.onViolet },
});
