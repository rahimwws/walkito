import { useEffect } from 'react';
import { Image, StyleSheet, Text, View, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';

import { v3MaxScale, v3Motion, v3Palette, v3Radius, v3Shadow, v3Size, v3Space, v3Type } from '@/shared/config';

import { behindOf } from '../stack';

const APP_ICON = require('@assets/icon-small.webp') as ImageSourcePropType;

export type V3BannerProps = {
  /** The app's name, as a notification shows it. */
  title: string;
  /** When, as it is written ("now", "7:00 AM"). */
  time: string;
  body: string;
  /** Banners fanned out behind it, up to two. */
  behind?: number;
  /** Milliseconds after mount before it drops in. */
  delay?: number;
  style?: StyleProp<ViewStyle>;
};

/**
 * A notification, the way it will arrive: the real app icon, dropping from
 * above and settling, the copies behind it fanning out a moment later. It is
 * a picture of what the reminder will look like, not a control, and is read
 * out whole as one line. Under Reduce Motion it fades in where it is.
 */
export function V3Banner({ title, time, body, behind = 2, delay = 0, style }: V3BannerProps) {
  const reduceMotion = useReducedMotion();
  const drop = useSharedValue(0);
  const fan = useSharedValue(0);

  useEffect(() => {
    drop.value = withDelay(delay, withSpring(1, { ...v3Motion.spring.settle, reduceMotion: ReduceMotion.System }));
    fan.value = withDelay(delay + v3Motion.timing.bannerFan, withSpring(1, { ...v3Motion.spring.settle, reduceMotion: ReduceMotion.System }));
  }, [delay, drop, fan]);

  const front = useAnimatedStyle(() => ({
    opacity: Math.min(drop.value * 1.8, 1),
    transform: [{ translateY: reduceMotion ? 0 : (1 - drop.value) * -v3Size.bannerRise }],
  }));
  const back = useAnimatedStyle(() => ({ opacity: fan.value, transform: [{ translateY: reduceMotion ? 0 : (1 - fan.value) * -v3Size.bannerRise }] }));

  return (
    <View style={style}>
      {behindOf(behind, v3Size.stackInset, v3Size.stackDrop).map((copy, i) => (
        <Animated.View
          key={i}
          style={[styles.copy, { left: copy.inset, right: copy.inset, top: copy.drop, bottom: -copy.drop, opacity: copy.fade, zIndex: -1 - i }, back]}
        />
      ))}
      <Animated.View accessible accessibilityLabel={`${title}, ${time}. ${body}`} style={[styles.banner, front]}>
        <Image source={APP_ICON} style={styles.icon} />
        <View style={styles.text}>
          <View style={styles.top}>
            <Text style={styles.title} numberOfLines={1} maxFontSizeMultiplier={v3MaxScale.button}>
              {title}
            </Text>
            <Text style={styles.time} maxFontSizeMultiplier={v3MaxScale.button}>
              {time}
            </Text>
          </View>
          <Text style={styles.body} maxFontSizeMultiplier={v3MaxScale.button}>
            {body}
          </Text>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    gap: v3Space.md,
    padding: v3Space.lg,
    borderRadius: v3Radius.card,
    borderCurve: 'continuous',
    backgroundColor: v3Palette.surface,
    boxShadow: v3Shadow.card,
  },
  copy: { position: 'absolute', borderRadius: v3Radius.card, borderCurve: 'continuous', backgroundColor: v3Palette.surface, boxShadow: v3Shadow.card },
  icon: { width: v3Size.bannerIcon, height: v3Size.bannerIcon, borderRadius: 11, borderCurve: 'continuous' },
  text: { flex: 1, gap: v3Space.xs },
  top: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: v3Space.sm },
  title: { ...v3Type.label, flexShrink: 1, color: v3Palette.ink },
  time: { ...v3Type.caption, color: v3Palette.inkMuted },
  body: { ...v3Type.caption, color: v3Palette.ink },
});
