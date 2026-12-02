import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useEffect, type ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  ReduceMotion,
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { v3Motion, v3Palette, v3Radius, v3Size } from '@/shared/config';

export type CTileProps = {
  /** What a screen reader says: the label of the answer. */
  label: string;
  selected: boolean;
  /** One of any number: a check box. Otherwise one of several: a radio. */
  multi?: boolean;
  onPress: () => void;
  /** The tick disc in the corner when chosen (grid tiles). */
  corner?: boolean;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

/**
 * A tile of a grid answer (spec D5): white, radius 20, no shadow; chosen, the
 * soft violet wash with a 2 pt violet border and, where asked for, a tick
 * disc in its corner. Springs on the choice, sinks under a finger.
 */
export function CTile({ label, selected, multi = false, onPress, corner = true, style, children }: CTileProps) {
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
  const tick = useAnimatedStyle(() => ({
    opacity: Math.min(Math.max(on.value, 0), 1),
    transform: [{ scale: reduceMotion ? 1 : 0.4 + 0.6 * on.value }],
  }));

  return (
    <Pressable
      accessibilityRole={multi ? 'checkbox' : 'radio'}
      accessibilityLabel={label}
      accessibilityState={{ checked: selected }}
      onPressIn={() => {
        pressed.value = withTiming(1, { duration: v3Motion.timing.pressIn, reduceMotion: ReduceMotion.Never });
      }}
      onPressOut={() => {
        pressed.value = withSpring(0, { ...v3Motion.spring.press, reduceMotion: ReduceMotion.Never });
      }}
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}
      style={style}>
      <Animated.View style={[styles.tile, face]}>
        {children}
        {corner && (
          <Animated.View style={[styles.tick, tick]}>
            <HugeiconsIcon icon={Tick02Icon} size={16} color={v3Palette.onViolet} strokeWidth={3} />
          </Animated.View>
        )}
      </Animated.View>
    </Pressable>
  );
}

/** The page-coloured (white when chosen) disc a tile's picture sits in. */
export function CDisc({ size, children }: { size: number; children: ReactNode }) {
  return <View style={[styles.disc, { width: size, height: size, borderRadius: size / 2 }]}>{children}</View>;
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    borderRadius: v3Radius.option,
    borderCurve: 'continuous',
    borderWidth: v3Size.line,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tick: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: v3Palette.violet,
  },
  disc: { alignItems: 'center', justifyContent: 'center', backgroundColor: v3Palette.page },
});
