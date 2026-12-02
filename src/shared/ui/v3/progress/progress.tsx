import * as Haptics from 'expo-haptics';
import { useEffect, useRef } from 'react';
import { AccessibilityInfo, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  ReduceMotion,
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { v3Motion, v3Palette, v3Radius, v3Size, v3Space, v3Stamp } from '@/shared/config';
import { FluentIcon } from '@/shared/ui/fluent-icon';

import { V3_STAMP_ICONS } from '../plan-card';

export type V3ProgressProps = {
  /** How far along, 0 to 1: one continuous bar. */
  value?: number;
  /**
   * Or the path (spec B2, D3): a short bar per chapter, each 0 to 1, each
   * ending in the round node that is the chapter's stamp. A bar fills as its
   * chapter's screens pass; on a full bar the node is earned, `landAfter` ms
   * later, with the success haptic and `stampLabel` said to a screen reader.
   * `value` is then ignored.
   */
  chapters?: readonly number[];
  /** Read out for the whole path: "Part 2 of 4". */
  accessibilityLabel?: string;
  /** Said to a screen reader as a stamp lands: "New stamp on your plan". */
  stampLabel?: string;
  style?: StyleProp<ViewStyle>;
};

function clamp(value: number): number {
  return Number.isFinite(value) ? Math.min(Math.max(value, 0), 1) : 0;
}

/**
 * How far through a flow somebody is: a bar, or the path of chapters.
 *
 * The fill moves to each new value on the settle curve and, given 1, fills to
 * the end: whether the last step reads 100% is the caller's arithmetic, not
 * the bar's. Under Reduce Motion the fill is simply there, and a node
 * fades instead of turning and popping.
 */
export function V3Progress({ value = 0, chapters, accessibilityLabel, stampLabel, style }: V3ProgressProps) {
  const path = chapters != null && chapters.length > 0;
  const fills = path ? chapters.map(clamp) : [clamp(value)];
  const overall = fills.reduce((sum, fill) => sum + fill, 0) / fills.length;
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(overall * 100) }}
      style={[styles.row, path && styles.path, style]}>
      {fills.map((fill, i) => (
        <PathStep key={i} fill={fill} path={path} icon={i} stampLabel={stampLabel} newest={(fills[i + 1] ?? 0) === 0} />
      ))}
    </View>
  );
}

function PathStep({ fill, path, icon, stampLabel, newest }: { fill: number; path: boolean; icon: number; stampLabel?: string; newest: boolean }) {
  return (
    <>
      <Bar fill={fill} path={path} />
      {path && <Node earned={fill >= 1} newest={newest} icon={icon} stampLabel={stampLabel} />}
    </>
  );
}

function Bar({ fill, path }: { fill: number; path: boolean }) {
  const at = useSharedValue(fill);
  useEffect(() => {
    at.value = path
      ? withSpring(fill, { ...v3Motion.spring.settle, reduceMotion: ReduceMotion.System })
      : withTiming(fill, {
          duration: v3Motion.timing.progress,
          easing: Easing.bezier(...v3Motion.easing.settle),
          reduceMotion: ReduceMotion.System,
        });
  }, [fill, path, at]);
  const style = useAnimatedStyle(() => ({ width: `${Math.min(Math.max(at.value, 0), 1) * 100}%` }));
  return (
    <View style={path ? styles.pathTrack : styles.track}>
      <Animated.View style={[path ? styles.pathFill : styles.fill, style]} />
    </View>
  );
}

/**
 * A chapter's stamp in the header. Idle: white at 80%, its drawing pale.
 * Earned: solid white, a violet ring, tilted. The newest earned node, while
 * the next chapter has not begun, is lifted to 1.28 in a halo. Earned while
 * on screen, it lands: after `landAfter`, with a pop and the success haptic.
 */
function Node({ earned, newest, icon, stampLabel }: { earned: boolean; newest: boolean; icon: number; stampLabel?: string }) {
  const reduceMotion = useReducedMotion();
  const on = useSharedValue(earned ? 1 : 0);
  const lift = useSharedValue(earned && newest ? 1 : 0);
  const mounted = useRef(false);
  const wasEarned = useRef(earned);

  useEffect(() => {
    const landing = mounted.current && earned && !wasEarned.current;
    mounted.current = true;
    wasEarned.current = earned;
    const delay = landing ? v3Stamp.landAfter : 0;
    if (!earned) {
      on.value = withTiming(0, { duration: v3Motion.timing.stepFade, reduceMotion: ReduceMotion.Never });
      lift.value = withTiming(0, { duration: v3Motion.timing.stepFade, reduceMotion: ReduceMotion.Never });
      return undefined;
    }
    on.value = withDelay(delay, withTiming(1, { duration: v3Motion.timing.stepFade, reduceMotion: ReduceMotion.Never }));
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (landing) {
      timer = setTimeout(() => {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        if (stampLabel != null) AccessibilityInfo.announceForAccessibility(stampLabel);
      }, delay);
    }
    if (newest) {
      lift.value = withDelay(
        delay,
        reduceMotion ? withTiming(1, { duration: v3Motion.timing.stepFade }) : withSpring(1, { ...v3Motion.spring.pop, reduceMotion: ReduceMotion.Never }),
      );
    } else {
      lift.value = withTiming(0, { duration: v3Motion.timing.fade, reduceMotion: ReduceMotion.Never });
    }
    return () => {
      if (timer != null) clearTimeout(timer);
    };
    // A node is earned or not; the label is only said as it lands.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [earned, newest]);

  const disc = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(on.value, [0, 1], [v3Stamp.path.idle, v3Palette.surface]),
    borderColor: interpolateColor(on.value, [0, 1], ['rgba(109, 40, 217, 0)', v3Palette.violet]),
    transform: [
      { rotate: `${v3Stamp.path.nodeTurn * on.value}deg` },
      { scale: reduceMotion ? 1 : 1 + (v3Stamp.path.nodeLift - 1) * lift.value },
    ],
  }));
  const halo = useAnimatedStyle(() => ({ opacity: reduceMotion ? 0 : lift.value, transform: [{ scale: 1 }] }));
  const drawing = useAnimatedStyle(() => ({ opacity: v3Stamp.unearnedOpacity + (1 - v3Stamp.unearnedOpacity) * on.value }));

  return (
    <View style={styles.nodeBox} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Animated.View pointerEvents="none" style={[styles.nodeHalo, halo]} />
      <Animated.View style={[styles.node, disc]}>
        <Animated.View style={drawing}>
          <FluentIcon name={V3_STAMP_ICONS[icon]} size={v3Stamp.path.nodeIcon} />
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: v3Space.xs, alignItems: 'center' },
  path: { gap: 0 },
  track: {
    flex: 1,
    height: v3Size.progressHeight,
    borderRadius: v3Radius.pill,
    backgroundColor: v3Palette.track,
    overflow: 'hidden',
  },
  fill: { height: v3Size.progressHeight, borderRadius: v3Radius.pill, backgroundColor: v3Palette.violet },
  pathTrack: {
    flex: 1,
    height: v3Stamp.path.bar,
    borderRadius: v3Stamp.path.bar / 2,
    backgroundColor: v3Stamp.path.idle,
    overflow: 'hidden',
  },
  pathFill: { height: v3Stamp.path.bar, borderRadius: v3Stamp.path.bar / 2, backgroundColor: v3Palette.violet },
  nodeBox: {
    width: v3Stamp.path.node + v3Stamp.path.nodeAir * 2,
    height: v3Stamp.path.node,
    alignItems: 'center',
    justifyContent: 'center',
  },
  node: {
    width: v3Stamp.path.node,
    height: v3Stamp.path.node,
    borderRadius: v3Stamp.path.node / 2,
    borderWidth: v3Size.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeHalo: {
    position: 'absolute',
    width: v3Stamp.path.node * v3Stamp.path.nodeLift + v3Stamp.path.nodeHalo * 2,
    height: v3Stamp.path.node * v3Stamp.path.nodeLift + v3Stamp.path.nodeHalo * 2,
    borderRadius: v3Stamp.path.node,
    backgroundColor: v3Stamp.halo,
  },
});
