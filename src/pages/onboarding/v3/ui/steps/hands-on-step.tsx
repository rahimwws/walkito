import * as Haptics from 'expo-haptics';
import { useEffect } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { v3MaxScale, v3Motion, v3Palette, v3Pastels, v3Space, v3Type, v3Vivid } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { walkingRig } from '@/shared/ui/mascot';
import { V3Button } from '@/shared/ui/v3/button';
import { V3Display } from '@/shared/ui/v3/display';
import { V3MascotStage } from '@/shared/ui/v3/mascot-stage';
import { V3Body, useV3ScreenTint } from '@/shared/ui/v3/screen';

import { safetyFlagged } from '../../model/steps';
import type { V3StepProps } from '../step-props';

const HERO = 240;
const HERO_SMALL = 160;
const ENTER_FROM = 40;

/**
 * Screen `hands-on` (C13): the mode changes from talking to doing, and a shoe
 * comes off. Nothing is kept here (the engine tracks `onboarding_hands_on`
 * and the skip rules read the answer): "Shoe's off" is `yes`, and "I can't
 * right now" is `later`, which steps over the two checks, the move and the
 * reward. With a safety flag the sub promises the checks alone, since the
 * move is not offered. Leaving through the link is stamp 3 for the header:
 * a success haptic and nothing else.
 */
export function HandsOnStep({ answers, next, busy }: V3StepProps) {
  const t = useT();
  const { height } = useWindowDimensions();
  const small = height < 740;
  const size = small ? HERO_SMALL : HERO;
  useV3ScreenTint('butter', true);

  const reduceMotion = useReducedMotion();
  const arrive = useSharedValue(reduceMotion ? 1 : 0);
  useEffect(() => {
    arrive.value = reduceMotion
      ? withTiming(1, { duration: v3Motion.timing.fade, reduceMotion: ReduceMotion.Never })
      : withSpring(1, { ...v3Motion.spring.settle, reduceMotion: ReduceMotion.Never });
  }, [arrive, reduceMotion]);
  const walk = useAnimatedStyle(() => ({ opacity: Math.min(arrive.value * 2, 1), transform: [{ translateX: (1 - arrive.value) * ENTER_FROM }] }));

  const later = () => {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    next({ 'hands-on': ['later'] });
  };

  return (
    <V3Body
      fade={false}
      contentStyle={styles.content}
      footer={
        <>
          <V3Button label={t('v3.hands.cta')} onPress={() => next({ 'hands-on': ['yes'] })} loading={busy} />
          <V3Button label={t('v3.hands.skip')} variant="ghost" onPress={later} />
        </>
      }>
      <View style={styles.hero}>
        <View style={[styles.disc, styles.discLeft]} />
        <View style={[styles.disc, styles.discRight]} />
        <Shapes size={size} />
        <Animated.View style={walk}>
          <V3MascotStage rig={walkingRig} size={size} surface={v3Pastels.butter} />
        </Animated.View>
      </View>
      <V3Display text={t('v3.hands.title')} align="center" />
      <Text style={styles.sub} maxFontSizeMultiplier={v3MaxScale.body}>
        {safetyFlagged(answers) ? t('v3.hands.subChecksOnly') : t('v3.hands.sub')}
      </Text>
    </V3Body>
  );
}

/** Four shapes round the mascot: an orange star, a violet star, a blue dot and a green squiggle. Never text. */
function Shapes({ size }: { size: number }) {
  const [orange, blue, green, , violet] = v3Vivid;
  return (
    <Svg width={size + 140} height={size} viewBox={`0 0 ${size + 140} ${size}`} style={styles.shapes} pointerEvents="none" accessibilityElementsHidden>
      <Path d="M24 4 L28.4 17.2 L42 17.4 L31 25.6 L35 38.8 L24 30.8 L13 38.8 L17 25.6 L6 17.4 L19.6 17.2 Z" fill={orange} transform="translate(0 24)" />
      <Path d="M24 4 L28.4 17.2 L42 17.4 L31 25.6 L35 38.8 L24 30.8 L13 38.8 L17 25.6 L6 17.4 L19.6 17.2 Z" fill={violet} transform={`translate(${size + 70} 12) scale(0.72)`} />
      <Circle cx={size + 100} cy={size * 0.52} r={7} fill={blue} />
      <Path d="M8 0 C14 -8 20 8 26 0 C32 -8 38 8 44 0" stroke={green} strokeWidth={5} strokeLinecap="round" fill="none" transform={`translate(12 ${size * 0.78})`} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  content: { alignItems: 'center', gap: v3Space.xl, paddingTop: v3Space.xl },
  hero: { alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center', paddingTop: v3Space.sm },
  disc: { position: 'absolute', borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.3)' },
  discLeft: { width: 240, height: 240, left: -90, top: -20 },
  discRight: { width: 200, height: 200, right: -90, top: -40 },
  shapes: { position: 'absolute', top: v3Space.sm },
  sub: { ...v3Type.body, color: v3Palette.ink, textAlign: 'center', paddingHorizontal: v3Space.sm },
});
