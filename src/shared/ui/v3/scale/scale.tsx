import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { ReduceMotion, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { v3MaxScale, v3Motion, v3Palette, v3Radius, v3Size, v3Space, v3Type } from '@/shared/config';

import { scaleNudge, scaleOffsetOf, scaleValueAt } from './stops';

const INSET = v3Size.scaleThumb / 2;

export type V3ScaleProps = {
  value: number;
  /** Called with each number the thumb reaches, as it reaches it, so whatever
   * answers the scale (the mascot's pose) can change under the finger. */
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  /** What the two ends mean, under the track. */
  minLabel?: string;
  maxLabel?: string;
  /** The value as a screen reader says it: `(n) => t('onboarding.morning.a11y', { score: n })`. */
  valueLabel: (value: number) => string;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

/**
 * A scale of whole numbers, 0 to 10 unless told otherwise: the number large
 * above a track, and a thumb that steps from stop to stop with a tick under
 * the finger at each.
 *
 * The number and the track are the ink and the violet whatever the value:
 * colour says where the thumb is, never whether that is good or bad.
 *
 * A touch anywhere on the track takes the thumb there; a drag moves it. A
 * screen reader gets one adjustable control and moves it a number at a time.
 * Under Reduce Motion the thumb is at its stop without travelling.
 */
export function V3Scale({ value, onChange, min = 0, max = 10, minLabel, maxLabel, valueLabel, accessibilityLabel, style }: V3ScaleProps) {
  const [width, setWidth] = useState(0);
  const at = useSharedValue(scaleOffsetOf(value, width, min, max, INSET));
  const pop = useSharedValue(1);
  /** The number under the finger, on the UI thread: a tick per change. */
  const live = useSharedValue(value);

  useEffect(() => {
    live.value = value;
    at.value = withTiming(scaleOffsetOf(value, width, min, max, INSET), {
      duration: v3Motion.timing.scaleStep,
      reduceMotion: ReduceMotion.System,
    });
  }, [value, width, min, max, at, live]);

  const report = (next: number) => {
    void Haptics.selectionAsync();
    onChange(next);
  };

  const place = (x: number) => {
    'worklet';
    const next = scaleValueAt(x, width, min, max, INSET);
    if (next === live.value) return;
    live.value = next;
    pop.value = 1.08;
    pop.value = withSpring(1, { ...v3Motion.spring.pop, reduceMotion: ReduceMotion.System });
    scheduleOnRN(report, next);
  };

  // From the first touch: a tap on the track is an answer too.
  const pan = Gesture.Pan()
    .minDistance(0)
    .onBegin((event) => place(event.x))
    .onUpdate((event) => place(event.x));

  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: at.value - INSET }] }));
  const fill = useAnimatedStyle(() => ({ width: at.value }));
  const numeral = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));

  return (
    <View style={style}>
      <Animated.View style={numeral}>
        <Text style={styles.numeral} maxFontSizeMultiplier={v3MaxScale.chrome} accessibilityElementsHidden importantForAccessibility="no">
          {value}
        </Text>
      </Animated.View>
      <GestureDetector gesture={pan}>
        <View
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={accessibilityLabel}
          accessibilityValue={{ min, max, now: value, text: valueLabel(value) }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(event) => {
            const next = scaleNudge(value, event.nativeEvent.actionName === 'increment' ? 1 : -1, min, max);
            if (next !== value) report(next);
          }}
          onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
          style={styles.hit}>
          <View style={styles.track}>
            <Animated.View style={[styles.fill, fill]} />
          </View>
          <Animated.View style={[styles.thumb, thumb]} />
        </View>
      </GestureDetector>
      {(minLabel != null || maxLabel != null) && (
        <View style={styles.ends}>
          <Text style={styles.end} maxFontSizeMultiplier={v3MaxScale.button}>
            {minLabel}
          </Text>
          <Text style={[styles.end, styles.endRight]} maxFontSizeMultiplier={v3MaxScale.button}>
            {maxLabel}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  numeral: { ...v3Type.numeral, color: v3Palette.ink, textAlign: 'center', fontVariant: ['tabular-nums'] },
  /** Taller than the track: the whole strip takes the finger. */
  hit: { height: v3Size.target + v3Space.sm, justifyContent: 'center' },
  track: {
    height: v3Size.scaleTrack,
    borderRadius: v3Radius.pill,
    backgroundColor: v3Palette.track,
    overflow: 'hidden',
  },
  fill: { height: v3Size.scaleTrack, borderRadius: v3Radius.pill, backgroundColor: v3Palette.violet },
  thumb: {
    position: 'absolute',
    left: 0,
    width: v3Size.scaleThumb,
    height: v3Size.scaleThumb,
    borderRadius: v3Size.scaleThumb / 2,
    backgroundColor: v3Palette.surface,
    borderWidth: v3Size.line * 2,
    borderColor: v3Palette.violet,
  },
  ends: { flexDirection: 'row', justifyContent: 'space-between', gap: v3Space.lg, marginTop: v3Space.xs },
  end: { ...v3Type.caption, color: v3Palette.inkMuted, flex: 1 },
  endRight: { textAlign: 'right' },
});
