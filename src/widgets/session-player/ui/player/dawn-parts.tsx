import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

import { useIntake } from '@/entities/profile';
import { colors, fonts, stepsFor, target } from '@/shared/config';
import { StepImage } from '@/shared/ui/step-photos';

/** The Dawn gutter: 24pt either side of every secondary screen. */
export const GUTTER = 24;

/** Dynamic Type ceilings for display type only; body text is never capped. */
export const TITLE_SCALE = 2;
export const NUMERAL_SCALE = 1.2;

export const peach = 'transparent';

/** The Dawn type scale for these screens. */
export const dawnType = {
  title: fonts.bold(32, -0.85),
  header: fonts.bold(22, -0.45),
  body: fonts.regular(17),
  bodyStrong: fonts.semibold(17),
  meta: fonts.regular(15),
} as const;

/**
 * A move's drawn first step at an explicit size (iOS needs numbers, never
 * percentages). Renders nothing for an id with no steps; the caller keeps its
 * own words, so a missing drawing never leaves a hole in a layout.
 */
export function MoveStage({
  exerciseId,
  width,
  height,
  index = 0,
  style,
}: {
  exerciseId: string | null | undefined;
  width: number;
  height: number;
  index?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const side = useIntake()?.side;
  const steps = exerciseId == null ? null : stepsFor(exerciseId);
  if (steps == null || steps.length === 0 || width <= 0 || height <= 0) return null;
  const step = steps[Math.min(index, steps.length - 1)];
  if (step.image == null) return null;
  return (
    <View style={[{ width, height }, style]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <StepImage step={step} width={width} height={height} side={side} />
    </View>
  );
}

/** A hairline between groups. */
export function Rule({ style }: { style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.rule, style]} />;
}

/** Words only, 48pt tall: everything secondary. */
export function TextAction({
  label,
  onPress,
  disabled,
  quiet = false,
  style,
  textStyle,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  quiet?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: disabled === true }}
      disabled={disabled}
      hitSlop={4}
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}
      style={({ pressed }) => [styles.text, disabled && styles.off, pressed && styles.pressed, style]}>
      <Text maxFontSizeMultiplier={TITLE_SCALE} style={[styles.textLabel, quiet && styles.textQuiet, textStyle]}>
        {label}
      </Text>
    </Pressable>
  );
}

/** A bare Hugeicons glyph on a 44pt target, no disc: close, back, skip. */
export function GlyphButton({
  icon,
  label,
  onPress,
  size = 44,
  iconSize = 24,
  accent = false,
  disabled,
  style,
}: {
  icon: IconSvgElement;
  label: string;
  onPress: () => void;
  size?: number;
  iconSize?: number;
  accent?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: disabled === true }}
      disabled={disabled}
      hitSlop={Math.max(0, (target.min - size) / 2)}
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}
      style={({ pressed }) => [
        { width: size, height: size, borderRadius: size / 2 },
        styles.glyph,
        accent && styles.glyphAccent,
        disabled && styles.off,
        pressed && styles.pressed,
        style,
      ]}>
      <HugeiconsIcon icon={icon} size={iconSize} color={accent ? colors.accent : colors.text} strokeWidth={2} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  rule: { height: StyleSheet.hairlineWidth, backgroundColor: colors.separator },
  text: { minHeight: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  textLabel: { ...fonts.semibold(17), color: colors.text, textAlign: 'center' },
  textQuiet: { ...fonts.regular(17), color: colors.text2 },
  glyph: { alignItems: 'center', justifyContent: 'center' },
  glyphAccent: { backgroundColor: colors.accentSoft },
  off: { opacity: 0.4 },
  pressed: { opacity: 0.55 },
});
