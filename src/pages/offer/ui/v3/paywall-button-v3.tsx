import RefreshIcon from '@hugeicons/core-free-icons/RefreshIcon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { v3Motion } from '@/shared/config';

import { pw, pwScale, pwSize, pwType } from './look-v3';

export type PaywallButtonV3Props = {
  label: string;
  onPress: () => void;
  /** A white spinner before the label; presses are ignored. */
  busy?: boolean;
  /** Greyed, as while the prices load. */
  disabled?: boolean;
  /** A refresh glyph before the label: the retry of E8. */
  retry?: boolean;
};

/**
 * The paywall's one button (spec D4, E6): a 56 pt ink pill, the label in
 * white. It sinks to 0.97 and its fill to 88% under a finger, with a medium
 * impact on the press. Greyed, it keeps its place and loses its colour.
 */
export function PaywallButtonV3({ label, onPress, busy = false, disabled = false, retry = false }: PaywallButtonV3Props) {
  const reduceMotion = useReducedMotion();
  const pressed = useSharedValue(0);
  const inert = disabled || busy;
  const motion = useAnimatedStyle(() => ({
    opacity: 1 - pressed.value * 0.12,
    transform: reduceMotion ? [] : [{ scale: 1 - pressed.value * 0.03 }],
  }));
  const ink = disabled ? pw.inkSoft : pw.onViolet;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled, busy }}
      disabled={inert}
      onPressIn={() => {
        pressed.value = withTiming(1, { duration: 90, easing: Easing.out(Easing.quad), reduceMotion: ReduceMotion.Never });
      }}
      onPressOut={() => {
        pressed.value = withSpring(0, { ...v3Motion.spring.press, reduceMotion: ReduceMotion.Never });
      }}
      onPress={() => {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        onPress();
      }}>
      <Animated.View style={[styles.face, { backgroundColor: disabled ? pw.disabledFill : pw.ink }, motion]}>
        {busy && <ActivityIndicator size={20} color={pw.onViolet} />}
        {!busy && retry && <HugeiconsIcon icon={RefreshIcon} size={20} color={ink} strokeWidth={2.2} />}
        <Text style={[styles.label, { color: ink }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} maxFontSizeMultiplier={pwScale.bar}>
          {label}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  face: {
    minHeight: pwSize.button,
    borderRadius: pwSize.button / 2,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  label: { ...pwType.button, flexShrink: 1, textAlign: 'center' },
});
