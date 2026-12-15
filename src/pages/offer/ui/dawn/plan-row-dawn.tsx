import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { colors, fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';

import type { CardV3 } from '../../model/card-v3';
import { splitHighlight } from '../../model/plans';
import { dawnType } from './look';

export type PlanRowDawnProps = {
  card: CardV3;
  badge?: string | null;
  selected: boolean;
  hero?: boolean;
  state: 'ready' | 'missing';
  disabled: boolean;
  /** Text above 1.2: the price moves under the name. */
  stacked: boolean;
  onPress: () => void;
};

const FADE = { duration: 140, easing: Easing.out(Easing.quad), reduceMotion: ReduceMotion.System } as const;

/**
 * One way to pay, as a row: a radio, the name with what it saves or gives,
 * and the amount billed at the right, the largest figure of the plan. The
 * price phrase is one catalogue string whose marked span is that amount, so
 * each language orders figure and unit itself. The chosen row is tinted and
 * its radio filled; there is no card around it.
 */
export function PlanRowDawn({ card, badge, selected, state, stacked, disabled, onPress, hero = false }: PlanRowDawnProps) {
  const t = useT();
  const ready = state === 'ready';
  const lit = selected && ready;
  const on = useSharedValue(lit ? 1 : 0);
  useEffect(() => {
    on.value = withTiming(lit ? 1 : 0, FADE);
  }, [lit, on]);
  const tint = useAnimatedStyle(() => ({ opacity: on.value }));
  const fill = useAnimatedStyle(() => ({ opacity: on.value, transform: [{ scale: 0.6 + 0.4 * on.value }] }));

  const tag = card.tag ?? badge;
  const runs = card.phrase == null ? [] : splitHighlight(card.phrase);
  const plain = runs.map((run) => run.text).join('');
  const note = state === 'missing' ? t('paymentCare.unavailable') : card.note;
  const spoken = [card.title, tag, plain, note, lit ? t('offer3.card.a11ySelected') : null].filter((part): part is string => part != null && part !== '').join(', ');
  const below = stacked || runs.some((run) => run.lit && run.text.length > 8);

  const price = runs.map((run, i) => (
    <Text key={i} style={run.lit ? [styles.amount, hero && styles.heroAmount] : styles.unit}>{run.lit ? run.text : run.text.trim()}</Text>
  ));

  return (
    <Pressable
      accessibilityRole={hero ? 'button' : 'radio'}
      accessibilityLabel={spoken}
      accessibilityState={{ disabled: disabled || !ready, checked: hero ? undefined : lit }}
      disabled={disabled || !ready}
      onPress={onPress}
      style={({ pressed }) => [styles.row, lit && styles.selected, !ready && styles.quiet, pressed && styles.pressed]}>
      <Animated.View pointerEvents="none" style={[styles.tint, tint]} />
      <View style={styles.radio}>
        <Animated.View style={[styles.radioFill, fill]}>
          <HugeiconsIcon icon={Tick02Icon} size={14} color={colors.onAccent} strokeWidth={3} />
        </Animated.View>
      </View>
      <View style={styles.words}>
        <Text style={[styles.name, !ready && styles.nameQuiet]}>{card.title}</Text>
        {tag != null && tag !== '' && <Text style={styles.tag}>{tag}</Text>}
        {note != null && <Text style={styles.note}>{note}</Text>}
        {below && ready && <View style={styles.stackedPrice}>{price}</View>}
      </View>
      {!below && ready && <View style={styles.price}>{price}</View>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, paddingHorizontal: 12, borderWidth: 2, borderColor: colors.separator, borderRadius: 18, borderCurve: 'continuous', backgroundColor: colors.surface },
  selected: { borderColor: colors.accent },
  tint: { ...StyleSheet.absoluteFill, borderRadius: 14, borderCurve: 'continuous', backgroundColor: colors.accentSoft },
  quiet: { opacity: 0.55 },
  pressed: { opacity: 0.7 },
  radio: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: colors.separator, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  radioFill: { ...StyleSheet.absoluteFill, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  words: { flex: 1, flexShrink: 1, gap: 1 },
  name: { ...dawnType.option, color: colors.text },
  nameQuiet: { color: colors.text2 },
  tag: { ...dawnType.bodyStrong, color: colors.accent },
  note: { ...dawnType.body, color: colors.text2 },
  price: { alignItems: 'flex-end', flexShrink: 0, maxWidth: '42%' },
  stackedPrice: { marginTop: 4, alignItems: 'flex-start' },
  amount: { ...dawnType.amount, color: colors.text },
  heroAmount: { ...fonts.bold(30, -0.8), lineHeight: 36 },
  unit: { ...dawnType.body, color: colors.text2 },
});
