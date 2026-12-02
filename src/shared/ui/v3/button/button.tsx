import * as Haptics from 'expo-haptics';
import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { v3MaxScale, v3Motion, v3Palette, v3Radius, v3Size, v3Space, v3Type } from '@/shared/config';

export type V3ButtonVariant = 'primary' | 'secondary' | 'ghost';

export type V3ButtonProps = {
  label: string;
  onPress: () => void;
  /** `primary`: the one thing the screen asks for, filled violet.
   * `secondary`: beside or under it, on the soft violet.
   * `ghost`: words alone ("Skip", "Not now"). */
  variant?: V3ButtonVariant;
  size?: 'large' | 'small';
  disabled?: boolean;
  /** A spinner in place of the label; presses are ignored. */
  loading?: boolean;
  /** Before the label. */
  icon?: ReactNode;
  /** The tap's haptic. Medium for a primary button, light otherwise. */
  haptic?: 'light' | 'medium' | 'none';
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

const FILL: Record<V3ButtonVariant, string> = {
  primary: v3Palette.violet,
  secondary: v3Palette.violetSoft,
  ghost: 'transparent',
};

const LABEL: Record<V3ButtonVariant, string> = {
  primary: v3Palette.onViolet,
  secondary: v3Palette.violet,
  ghost: v3Palette.ink,
};

/**
 * The v3 button: a pill that sinks a little under a finger and springs back.
 *
 * Disabled, it keeps its place and its label and loses its colour, so a
 * screen never jumps as an answer makes it ready. Under Reduce Motion it
 * dims instead of moving.
 */
export function V3Button({
  label,
  onPress,
  variant = 'primary',
  size = 'large',
  disabled = false,
  loading = false,
  icon,
  haptic,
  accessibilityLabel,
  accessibilityHint,
  style,
  testID,
}: V3ButtonProps) {
  const reduceMotion = useReducedMotion();
  const pressed = useSharedValue(0);
  const inert = disabled || loading;

  const motion = useAnimatedStyle(() =>
    reduceMotion
      ? { opacity: 1 - pressed.value * 0.2 }
      : { transform: [{ scale: 1 - pressed.value * (1 - v3Motion.pressScale.button) }] },
  );

  const fill = disabled && variant !== 'ghost' ? v3Palette.disabled : FILL[variant];
  const ink = disabled ? v3Palette.onDisabled : LABEL[variant];
  const feel = haptic ?? (variant === 'primary' ? 'medium' : 'light');

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled, busy: loading }}
      disabled={inert}
      hitSlop={variant === 'ghost' ? 6 : 0}
      onPressIn={() => {
        pressed.value = withTiming(1, { duration: v3Motion.timing.pressIn, reduceMotion: ReduceMotion.Never });
      }}
      onPressOut={() => {
        pressed.value = withSpring(0, { ...v3Motion.spring.press, reduceMotion: ReduceMotion.Never });
      }}
      onPress={() => {
        if (feel !== 'none')
          void Haptics.impactAsync(feel === 'medium' ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light);
        onPress();
      }}
      style={style}>
      <Animated.View
        style={[
          styles.face,
          size === 'small' && styles.small,
          variant === 'ghost' && styles.ghost,
          { backgroundColor: fill },
          motion,
        ]}>
        {loading ? (
          <ActivityIndicator color={ink} />
        ) : (
          <>
            {icon}
            <Text
              style={[styles.label, { color: ink }]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
              maxFontSizeMultiplier={v3MaxScale.button}>
              {label}
            </Text>
          </>
        )}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  face: {
    minHeight: v3Size.buttonHeight,
    borderRadius: v3Radius.pill,
    paddingHorizontal: v3Space.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: v3Space.sm,
  },
  small: { minHeight: v3Size.buttonHeightSmall, paddingHorizontal: v3Space.lg },
  /** Words alone: as tall as a touch target, no taller. */
  ghost: { minHeight: v3Size.target },
  label: { ...v3Type.button, flexShrink: 1, textAlign: 'center' },
});
