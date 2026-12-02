import { useEffect } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { v3Motion, v3Palette, v3Radius, v3Size, v3Space } from '@/shared/config';

export type V3ProgressProps = {
  /** How far along, 0 to 1: one continuous bar. */
  value?: number;
  /** Or a segment per chapter, each 0 to 1 (`value` is then ignored). */
  chapters?: readonly number[];
  /** Read out with the percentage. */
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

function clamp(value: number): number {
  return Number.isFinite(value) ? Math.min(Math.max(value, 0), 1) : 0;
}

/**
 * How far through a flow somebody is: a bar, or one segment per chapter.
 *
 * The fill moves to each new value on the settle curve and, given 1, fills to
 * the end: whether the last step reads 100% is the caller's arithmetic, not
 * the bar's. Under Reduce Motion the fill is simply there.
 */
export function V3Progress({ value = 0, chapters, accessibilityLabel, style }: V3ProgressProps) {
  const fills = chapters != null && chapters.length > 0 ? chapters.map(clamp) : [clamp(value)];
  const overall = fills.reduce((sum, fill) => sum + fill, 0) / fills.length;
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(overall * 100) }}
      style={[styles.row, style]}>
      {fills.map((fill, i) => (
        <Segment key={i} fill={fill} />
      ))}
    </View>
  );
}

function Segment({ fill }: { fill: number }) {
  const at = useSharedValue(fill);
  useEffect(() => {
    at.value = withTiming(fill, {
      duration: v3Motion.timing.progress,
      easing: Easing.bezier(...v3Motion.easing.settle),
      reduceMotion: ReduceMotion.System,
    });
  }, [fill, at]);
  const style = useAnimatedStyle(() => ({ width: `${at.value * 100}%` }));
  return (
    <View style={styles.track}>
      <Animated.View style={[styles.fill, style]} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: v3Space.xs, alignItems: 'center' },
  track: {
    flex: 1,
    height: v3Size.progressHeight,
    borderRadius: v3Radius.pill,
    backgroundColor: v3Palette.track,
    overflow: 'hidden',
  },
  fill: { height: v3Size.progressHeight, borderRadius: v3Radius.pill, backgroundColor: v3Palette.violet },
});
