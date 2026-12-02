import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useEffect } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { ReduceMotion, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { v3MaxScale, v3Motion, v3Palette, v3Radius, v3Shadow, v3Size, v3Space, v3Type } from '@/shared/config';
import { FluentIcon, type FluentName } from '@/shared/ui/fluent-icon';

import { stampStates, type StampState } from './stamps';

/** The chapter's drawing on its stamp: where it hurts, her story, her feet, her plan. */
const STAMP_ICONS: readonly FluentName[] = ['foot', 'book', 'strength', 'calendar'];

export type V3PlanCardRow = {
  label: string;
  value: string;
  /** A violet tick at the right; `waiting` is the ring that becomes it (the loader). */
  mark?: 'done' | 'waiting';
};

export type V3PlanCardProps = {
  /** "Your plan", or "Ana's plan". */
  title: string;
  /** "Stamp 2 of 4", under the title. */
  subtitle?: string;
  /** Stamps earned, of four. */
  earned?: number;
  /** The 1-based stamp that has just been earned and lands now. */
  landing?: number;
  /** An accessibility label for the stamp row: "New stamp on your plan" when one lands. */
  stampLabel?: string;
  rows?: readonly V3PlanCardRow[];
  style?: StyleProp<ViewStyle>;
};

/**
 * Her plan card (spec B1, D7): the one object that persists through the flow
 * and is literally what she is making. A white card with four stamp slots at
 * the top right and a row for each thing she has told us. The screens only
 * render it: what is on it, and how many stamps, is derived from her answers
 * (`pages/onboarding/v3`). It floats on a tint, never on the page.
 *
 * A stamp that is landing comes down from large and settles; under Reduce
 * Motion it simply appears. The success haptic is the caller's.
 */
export function V3PlanCard({ title, subtitle, earned = 0, landing, stampLabel, rows = [], style }: V3PlanCardProps) {
  const slots = stampStates(earned, STAMP_ICONS.length, landing);
  return (
    <View style={[styles.card, style]}>
      <View style={styles.header}>
        <View style={styles.titles}>
          <Text style={styles.title} accessibilityRole="header" maxFontSizeMultiplier={v3MaxScale.body}>
            {title}
          </Text>
          {subtitle != null && (
            <Text style={styles.subtitle} maxFontSizeMultiplier={v3MaxScale.body}>
              {subtitle}
            </Text>
          )}
        </View>
        <View style={styles.stamps} accessible accessibilityLabel={stampLabel}>
          {slots.map((state, i) => (
            <Stamp key={i} state={state} icon={STAMP_ICONS[i]} tilt={i % 2 === 0 ? -10 : 8} />
          ))}
        </View>
      </View>
      {rows.map((row) => (
        <View key={row.label} style={styles.row}>
          <View style={styles.rowText}>
            <Text style={styles.rowLabel} maxFontSizeMultiplier={v3MaxScale.body}>
              {row.label}
            </Text>
            <Text style={styles.rowValue} maxFontSizeMultiplier={v3MaxScale.body}>
              {row.value}
            </Text>
          </View>
          {row.mark != null && (
            <View style={[styles.mark, row.mark === 'done' ? styles.markDone : styles.markWaiting]}>
              {row.mark === 'done' && <HugeiconsIcon icon={Tick02Icon} size={16} color={v3Palette.onViolet} strokeWidth={3} />}
            </View>
          )}
        </View>
      ))}
    </View>
  );
}

function Stamp({ state, icon, tilt }: { state: StampState; icon: FluentName; tilt: number }) {
  const scale = useSharedValue(state === 'landing' ? 2.2 : 1);
  const turn = useSharedValue(state === 'landing' ? -28 : tilt);
  useEffect(() => {
    if (state !== 'landing') return;
    // From large, whether the slot was drawn already or was empty until now.
    scale.value = 2.2;
    turn.value = -28;
    scale.value = withSpring(1.3, { ...v3Motion.spring.pop, reduceMotion: ReduceMotion.System });
    turn.value = withTiming(tilt, { duration: v3Motion.timing.fade, reduceMotion: ReduceMotion.System });
  }, [state, tilt, scale, turn]);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value}deg` }, { scale: scale.value }] }));
  return (
    <Animated.View style={[styles.slot, state === 'empty' ? styles.slotEmpty : styles.slotEarned, state === 'empty' ? undefined : style]}>
      {state !== 'empty' && <FluentIcon name={icon} size={v3Size.stampIcon} />}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingTop: v3Space.lg + v3Space.xs,
    paddingHorizontal: v3Space.xl - v3Space.xs,
    paddingBottom: v3Space.sm,
    borderRadius: v3Radius.card,
    borderCurve: 'continuous',
    backgroundColor: v3Palette.surface,
    boxShadow: v3Shadow.card,
  },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: v3Space.md, paddingBottom: v3Space.md },
  titles: { flex: 1, gap: v3Space.xs },
  title: { ...v3Type.bodyStrong, color: v3Palette.ink },
  subtitle: { ...v3Type.caption, color: v3Palette.inkMuted },
  stamps: { flexDirection: 'row', gap: v3Space.sm - 2 },
  slot: { width: v3Size.stamp, height: v3Size.stamp, borderRadius: v3Size.stamp / 2, alignItems: 'center', justifyContent: 'center' },
  slotEmpty: { borderWidth: v3Size.line, borderStyle: 'dashed', borderColor: v3Palette.markRing },
  slotEarned: { borderWidth: v3Size.line, borderColor: v3Palette.violet, backgroundColor: v3Palette.violetSoft },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: v3Space.md,
    paddingVertical: v3Space.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: v3Palette.line,
  },
  rowText: { flex: 1 },
  rowLabel: { ...v3Type.caption, color: v3Palette.inkMuted },
  rowValue: { ...v3Type.bodyStrong, color: v3Palette.ink },
  mark: { width: v3Size.check, height: v3Size.check, borderRadius: v3Size.check / 2, alignItems: 'center', justifyContent: 'center' },
  markDone: { backgroundColor: v3Palette.violet },
  markWaiting: { borderWidth: v3Size.line, borderColor: v3Palette.markRing },
});
