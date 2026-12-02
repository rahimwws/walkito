import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { v3MaxScale, v3Motion, v3Palette, v3Size, v3Type } from '@/shared/config';

import { V3NumberRoll } from '../number-roll';
import { ringGeometry, ringOffset, ringPercent } from './geometry';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export type V3RingProps = {
  /** 0 to 1. The ring moves to each new value; given 1, it closes. */
  progress: number;
  /** The percentage as it is written, from the catalogue. With it the ring
   * shows the number rolling in its middle; without, `children`. */
  percent?: (value: number) => string;
  children?: ReactNode;
  size?: number;
  stroke?: number;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

/**
 * A ring that fills, with the percentage counting in its middle: the plan
 * being put together. It follows `progress`, so what drives it (a timer,
 * rows ticking) is the screen's; nothing here runs on its own.
 *
 * Under Reduce Motion the ring is simply at its value.
 */
export function V3Ring({
  progress,
  percent,
  children,
  size = v3Size.ringSize,
  stroke = v3Size.ringStroke,
  accessibilityLabel,
  style,
}: V3RingProps) {
  const { radius, circumference } = ringGeometry(size, stroke);
  const offset = useSharedValue(ringOffset(0, circumference));
  useEffect(() => {
    offset.value = withTiming(ringOffset(progress, circumference), {
      duration: v3Motion.timing.ring,
      easing: Easing.bezier(...v3Motion.easing.settle),
      reduceMotion: ReduceMotion.System,
    });
  }, [progress, circumference, offset]);
  const drawn = useAnimatedProps(() => ({ strokeDashoffset: offset.value }));
  const now = ringPercent(progress);

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now }}
      style={[{ width: size, height: size }, styles.ring, style]}>
      <Svg width={size} height={size} style={styles.turned}>
        <Circle cx={size / 2} cy={size / 2} r={radius} stroke={v3Palette.track} strokeWidth={stroke} fill="none" />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={v3Palette.violet}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          animatedProps={drawn}
          fill="none"
        />
      </Svg>
      <View style={styles.middle}>
        {percent != null ? (
          <V3NumberRoll
            value={now}
            format={percent}
            duration={v3Motion.timing.ring}
            style={styles.percent}
            maxFontSizeMultiplier={v3MaxScale.chrome}
          />
        ) : (
          children
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  ring: { alignItems: 'center', justifyContent: 'center' },
  /** The stroke starts at twelve o'clock. */
  turned: { transform: [{ rotate: '-90deg' }] },
  middle: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  percent: { ...v3Type.heading, color: v3Palette.ink },
});
