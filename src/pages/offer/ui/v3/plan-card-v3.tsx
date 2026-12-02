import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useEffect, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  ReduceMotion,
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { v3MaxScale, v3Motion, v3Palette, v3Radius, v3Size, v3Space, v3Type } from '@/shared/config';

import type { PlanCopy } from '../../model/plans';

export type PlanCardV3Props = {
  copy: PlanCopy;
  /** The pill at the card's top: the free days, "Comeback price". */
  badge?: string | null;
  selected: boolean;
  /** A radio by the title, once there is more than one plan to choose from. */
  radio: boolean;
  /** The store answered and has no such plan: shown, never chosen. */
  disabled?: boolean;
  onPress: () => void;
  /** Under the plan's own lines, inside the card: its first charges. */
  children?: ReactNode;
};

/**
 * One plan in the v3 look: the row an answer is drawn as (`V3OptionCard`),
 * with the amount billed at the right as the card's largest figure and what
 * it is for under it. Chosen, the border and the wash spring to the violet
 * and the radio fills, so the choice is said by shape as well as colour.
 *
 * Until the store answers there is no figure: a quiet bar holds its place,
 * so nothing is quoted that the store has not said.
 *
 * PROVISIONAL placeholder: the design spec fixes the final card.
 */
export function PlanCardV3({ copy, badge, selected, radio, disabled = false, onPress, children }: PlanCardV3Props) {
  const reduceMotion = useReducedMotion();
  const lit = selected && !disabled;
  const on = useSharedValue(lit ? 1 : 0);
  useEffect(() => {
    on.value = reduceMotion
      ? withTiming(lit ? 1 : 0, { duration: v3Motion.timing.select, reduceMotion: ReduceMotion.Never })
      : withSpring(lit ? 1 : 0, { ...v3Motion.spring.select, reduceMotion: ReduceMotion.Never });
  }, [lit, on, reduceMotion]);

  const face = useAnimatedStyle(() => {
    const at = Math.min(Math.max(on.value, 0), 1);
    return {
      backgroundColor: interpolateColor(at, [0, 1], [v3Palette.surface, v3Palette.violetSoft]),
      borderColor: interpolateColor(at, [0, 1], [v3Palette.line, v3Palette.violet]),
    };
  });
  const mark = useAnimatedStyle(() => {
    const at = Math.min(Math.max(on.value, 0), 1);
    return {
      backgroundColor: interpolateColor(at, [0, 1], [v3Palette.surface, v3Palette.violet]),
      borderColor: interpolateColor(at, [0, 1], [v3Palette.line, v3Palette.violet]),
    };
  });
  const tick = useAnimatedStyle(() => ({
    opacity: Math.min(Math.max(on.value, 0), 1),
    transform: [{ scale: reduceMotion ? 1 : 0.4 + 0.6 * on.value }],
  }));

  const spoken = [copy.title, copy.price != null ? `${copy.price} ${copy.caption}` : null, copy.note, copy.perMonth, badge]
    .filter((part): part is string => part != null && part !== '')
    .join(', ');

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={spoken}
      accessibilityState={{ checked: lit, selected: lit, disabled }}
      disabled={disabled}
      onPress={onPress}>
      <Animated.View style={[styles.card, disabled && styles.disabled, face]}>
        {badge != null && badge !== '' && (
          <View style={styles.badge}>
            <Text style={styles.badgeText} numberOfLines={1} maxFontSizeMultiplier={v3MaxScale.chrome}>
              {badge}
            </Text>
          </View>
        )}
        <View style={styles.row}>
          {radio && (
            <Animated.View style={[styles.mark, mark]}>
              <Animated.View style={tick}>
                <HugeiconsIcon icon={Tick02Icon} size={18} color={v3Palette.onViolet} strokeWidth={2.6} />
              </Animated.View>
            </Animated.View>
          )}
          <View style={styles.words}>
            <Text style={styles.title} maxFontSizeMultiplier={v3MaxScale.title}>
              {copy.title}
            </Text>
            {copy.note != null && (
              <Text style={styles.note} maxFontSizeMultiplier={v3MaxScale.title}>
                {copy.note}
              </Text>
            )}
            {/* The year over a month: smaller than the amount billed at the
                right, which stays the most prominent figure. */}
            {copy.perMonth != null && (
              <Text style={styles.perMonth} maxFontSizeMultiplier={v3MaxScale.title}>
                {copy.perMonth}
              </Text>
            )}
          </View>
          <View style={styles.amount}>
            {copy.price != null ? (
              <Text style={styles.price} numberOfLines={1} maxFontSizeMultiplier={v3MaxScale.chrome}>
                {copy.price}
              </Text>
            ) : (
              <View style={styles.pricePending} />
            )}
            <Text style={styles.caption} numberOfLines={1} maxFontSizeMultiplier={v3MaxScale.chrome}>
              {copy.caption}
            </Text>
          </View>
        </View>
        {children}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: v3Space.md,
    padding: v3Space.lg,
    borderRadius: v3Radius.option,
    borderCurve: 'continuous',
    borderWidth: v3Size.line,
  },
  disabled: { opacity: 0.5 },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: v3Space.sm,
    paddingVertical: 2,
    borderRadius: v3Radius.pill,
    backgroundColor: v3Palette.violet,
  },
  badgeText: { ...v3Type.label, color: v3Palette.onViolet },
  row: { flexDirection: 'row', alignItems: 'center', gap: v3Space.md },
  mark: {
    width: v3Size.check,
    height: v3Size.check,
    borderRadius: v3Size.check / 2,
    borderWidth: v3Size.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  words: { flex: 1, gap: 2 },
  title: { ...v3Type.bodyStrong, color: v3Palette.ink },
  note: { ...v3Type.caption, color: v3Palette.inkMuted },
  perMonth: { ...v3Type.caption, color: v3Palette.ink },
  amount: { alignItems: 'flex-end' },
  price: { ...v3Type.price, color: v3Palette.ink },
  pricePending: { width: 72, height: 22, borderRadius: v3Space.sm, marginVertical: v3Space.xs, backgroundColor: v3Palette.track },
  caption: { ...v3Type.caption, color: v3Palette.inkMuted },
});
