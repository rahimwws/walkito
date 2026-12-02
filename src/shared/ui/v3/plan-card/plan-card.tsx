import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useEffect } from 'react';
import { AccessibilityInfo, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { v3MaxScale, v3Motion, v3Palette, v3Radius, v3Shadow, v3Size, v3Space, v3Stamp, v3Type } from '@/shared/config';
import { FluentIcon, type FluentName } from '@/shared/ui/fluent-icon';

import { stampStates, type StampState } from './stamps';

/** The chapter's drawing on its stamp: where it hurts, her story, her feet, her plan. Also on the progress header's nodes. */
export const V3_STAMP_ICONS: readonly FluentName[] = ['foot', 'book', 'strength', 'calendar'];

export type V3PlanCardRow = {
  label: string;
  value: string;
  /**
   * A violet tick at the right. `waiting` is the 2 pt ring that becomes it
   * (the loader): its value is read in the soft ink until the tick comes.
   */
  mark?: 'done' | 'waiting';
};

export type V3PlanCardProps = {
  /** "Your plan", or "Ana's plan". */
  title: string;
  /** "Stamp 3 of 4", under the title. */
  subtitle?: string;
  /** Stamps earned, of four. */
  earned?: number;
  /** The 1-based stamp that has just been earned and lands now. */
  landing?: number;
  /** Wait this long (ms) before that stamp comes down: the screen's own entrance first. */
  landingDelay?: number;
  /** Said to a screen reader as the stamp lands: "New stamp on your plan". Also the stamp row's label. */
  stampLabel?: string;
  rows?: readonly V3PlanCardRow[];
  style?: StyleProp<ViewStyle>;
};

/**
 * Her plan card (spec B1, D7): the one object that persists through the flow
 * and is literally what she is making. A white card with four stamp slots at
 * the top right and a row for each thing she has told us. The screens only
 * render it: what is on it, and how many stamps, comes from her answers
 * (`pages/onboarding/v3/model/plan-card`, `useV3PlanCard`). It floats on a
 * tint, never on the page: the screen gives it its own entrance (a `pop`).
 *
 * A stamp that is `landing` comes down from large and tilted, settles at 1.3
 * in a violet halo (kept until the screen is left) with one more halo that
 * grows once and fades, and fires the success haptic. Under Reduce Motion it
 * simply fades in at its size, with no halo.
 */
export function V3PlanCard({ title, subtitle, earned = 0, landing, landingDelay = 0, stampLabel, rows = [], style }: V3PlanCardProps) {
  const slots = stampStates(earned, V3_STAMP_ICONS.length, landing);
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
            <Stamp key={i} state={state} icon={V3_STAMP_ICONS[i]} tilt={v3Stamp.tilts[i]} delay={landingDelay} label={stampLabel} />
          ))}
        </View>
      </View>
      {rows.map((row) => (
        <View key={row.label} style={styles.row}>
          <View style={styles.rowText}>
            <Text style={styles.rowLabel} maxFontSizeMultiplier={v3MaxScale.body}>
              {row.label}
            </Text>
            <Text
              style={[styles.rowValue, row.mark === 'waiting' && styles.rowValueWaiting]}
              maxFontSizeMultiplier={v3MaxScale.body}>
              {row.value}
            </Text>
          </View>
          {row.mark != null && <RowMark done={row.mark === 'done'} />}
        </View>
      ))}
    </View>
  );
}

/** The ring that becomes a tick: the tick pops in as the row is done. */
function RowMark({ done }: { done: boolean }) {
  const scale = useSharedValue(1);
  const first = useSharedValue(true);
  useEffect(() => {
    if (first.value) {
      first.value = false;
      return;
    }
    if (!done) return;
    scale.value = 0.6;
    scale.value = withSpring(1, { ...v3Motion.spring.pop, reduceMotion: ReduceMotion.System });
  }, [done, first, scale]);
  const pop = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={[styles.mark, done ? styles.markDone : styles.markWaiting, done ? pop : undefined]}>
      {done && <HugeiconsIcon icon={Tick02Icon} size={16} color={v3Palette.onViolet} strokeWidth={3} />}
    </Animated.View>
  );
}

function Stamp({
  state,
  icon,
  tilt,
  delay,
  label,
}: {
  state: StampState;
  icon: FluentName;
  tilt: number;
  delay: number;
  label?: string;
}) {
  const reduceMotion = useReducedMotion();
  const landing = state === 'landing';
  const scale = useSharedValue(landing && !reduceMotion ? v3Stamp.from.scale : 1);
  const turn = useSharedValue(landing && !reduceMotion ? v3Stamp.from.turn : tilt);
  const opacity = useSharedValue(landing ? 0 : 1);
  const halo = useSharedValue(0);
  const ring = useSharedValue(0);

  useEffect(() => {
    if (!landing) {
      opacity.value = 1;
      return undefined;
    }
    const timer = setTimeout(() => {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      if (label != null) AccessibilityInfo.announceForAccessibility(label);
    }, delay);
    if (reduceMotion) {
      opacity.value = withDelay(delay, withTiming(1, { duration: v3Motion.timing.stepFade, reduceMotion: ReduceMotion.Never }));
      return () => clearTimeout(timer);
    }
    opacity.value = withDelay(delay, withTiming(1, { duration: 120, reduceMotion: ReduceMotion.Never }));
    scale.value = withDelay(delay, withSpring(v3Stamp.rest, { ...v3Motion.spring.pop, reduceMotion: ReduceMotion.Never }));
    turn.value = withDelay(delay, withTiming(tilt, { duration: v3Motion.timing.fade, reduceMotion: ReduceMotion.Never }));
    ring.value = withDelay(
      delay,
      withTiming(1, { duration: v3Stamp.haloMs, easing: Easing.out(Easing.quad), reduceMotion: ReduceMotion.Never }),
    );
    halo.value = withDelay(delay, withTiming(1, { duration: 120, reduceMotion: ReduceMotion.Never }));
    return () => clearTimeout(timer);
    // The stamp lands once, as its slot turns to `landing`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [landing]);

  const body = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ rotate: `${turn.value}deg` }, { scale: scale.value }],
  }));
  const settled = useAnimatedStyle(() => ({ opacity: halo.value }));
  const grows = useAnimatedStyle(() => ({
    opacity: 0.7 * (1 - ring.value) * (ring.value > 0 ? 1 : 0),
    transform: [{ scale: v3Stamp.haloFrom + (v3Stamp.haloTo - v3Stamp.haloFrom) * ring.value }],
  }));

  if (state === 'empty') return <View style={[styles.slot, styles.slotEmpty]} />;
  return (
    <View style={styles.slot}>
      {landing && <View style={[styles.slot, styles.slotEmpty, StyleSheet.absoluteFill]} />}
      {landing && !reduceMotion && <Animated.View pointerEvents="none" style={[styles.halo, styles.haloGrowing, grows]} />}
      {landing && !reduceMotion && <Animated.View pointerEvents="none" style={[styles.halo, settled]} />}
      <Animated.View style={[styles.slot, styles.slotEarned, body]}>
        <FluentIcon name={icon} size={v3Size.stampIcon} />
      </Animated.View>
    </View>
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
  halo: {
    position: 'absolute',
    width: v3Size.stamp * v3Stamp.rest + v3Stamp.haloWidth * 2,
    height: v3Size.stamp * v3Stamp.rest + v3Stamp.haloWidth * 2,
    borderRadius: v3Size.stamp,
    backgroundColor: v3Stamp.halo,
  },
  haloGrowing: { width: v3Size.stamp, height: v3Size.stamp },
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
  rowValueWaiting: { color: v3Palette.inkMuted },
  mark: { width: v3Size.check, height: v3Size.check, borderRadius: v3Size.check / 2, alignItems: 'center', justifyContent: 'center' },
  markDone: { backgroundColor: v3Palette.violet },
  markWaiting: { borderWidth: v3Size.line, borderColor: v3Palette.markRing },
});
