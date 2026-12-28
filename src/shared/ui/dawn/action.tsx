import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { colors, fonts } from '@/shared/config';

export function Action({ label, onPress, play, disabled, style, maxFontSizeMultiplier }: {
  label: string;
  onPress: () => void;
  play?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  maxFontSizeMultiplier?: number;
}) {
  const scale = useSharedValue(1);
  const feedback = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const press = (down: boolean) => {
    scale.value = withTiming(down ? 0.975 : 1, { duration: down ? 100 : 170, easing: Easing.out(Easing.cubic), reduceMotion: ReduceMotion.System });
  };
  return (
    <Animated.View style={[feedback, style]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPressIn={() => press(true)}
        onPressOut={() => press(false)}
        onPress={() => { void Haptics.selectionAsync(); onPress(); }}
        style={({ pressed }) => [s.action, disabled && s.disabled, pressed && s.pressed]}>
        {play && <Svg width={19} height={20} viewBox="0 0 19 20"><Path fill={colors.onAccent} d="M3 3Q3 0 6 1.5L17 8Q20 10 17 12L6 18.5Q3 20 3 17Z" /></Svg>}
        <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={s.label}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  action: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10, paddingVertical: 15, paddingHorizontal: 18, minHeight: 56, borderRadius: 36, backgroundColor: colors.accent },
  label: { ...fonts.semibold(18, -0.25), color: colors.onAccent, textAlign: 'center', flexShrink: 1 },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.84 },
});
