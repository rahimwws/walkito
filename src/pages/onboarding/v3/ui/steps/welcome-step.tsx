import Clock01Icon from '@hugeicons/core-free-icons/Clock01Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { setProfileEmail } from '@/entities/profile';
import { DAY_ONE_MINUTES } from '@/features/first-session';
import { SignInSheet } from '@/features/sign-in';
import { v3Fonts, v3MaxScale, v3Motion, v3Palette, v3Radius, v3Shadow, v3Size, v3Space, v3Type, v3Vivid } from '@/shared/config';
import { track } from '@/shared/lib/analytics';
import { useT } from '@/shared/lib/i18n';
import { waveRig } from '@/shared/ui/mascot';
import { V3Bubble } from '@/shared/ui/v3/mascot-stage';
import { V3Button } from '@/shared/ui/v3/button';
import { V3Display } from '@/shared/ui/v3/display';
import { V3MascotStage } from '@/shared/ui/v3/mascot-stage';
import { V3Body, useV3ScreenTint } from '@/shared/ui/v3/screen';

import type { V3StepProps } from '../step-props';

const SHORT_SCREEN = 740;
const HERO = 244;
/** Where the little shapes come in: after the bubble, 60 ms apart. */
const PROPS_AT = 300;
const PROPS_STEP = 60;
const BUBBLE_AT = 250;

const SPARKLE = 'M12 0 C13 8 16 11 24 12 C16 13 13 16 12 24 C11 16 8 13 0 12 C8 11 11 8 12 0 Z';
const SQUIGGLE = 'M3 17 C6 5 14 5 17 17 C20 5 28 5 31 17';

type Prop = { kind: 'star' | 'dot' | 'squiggle'; size: number; color: string; style: { left?: string; right?: string; top: number } };
const PROPS: readonly Prop[] = [
  { kind: 'star', size: 26, color: v3Vivid[3], style: { left: '10%', top: 78 } },
  { kind: 'star', size: 18, color: v3Vivid[0], style: { right: '12%', top: 40 } },
  { kind: 'dot', size: 16, color: v3Vivid[2], style: { right: '8%', top: 260 } },
  { kind: 'squiggle', size: 46, color: v3Vivid[1], style: { left: '8%', top: 280 } },
  { kind: 'dot', size: 10, color: v3Vivid[4], style: { left: '19%', top: 158 } },
  { kind: 'star', size: 14, color: v3Vivid[4], style: { right: '22%', top: 190 } },
];

/**
 * Screen `welcome` (C01): a character and a promise in the first second, and
 * one obvious thing to tap. Nothing she needs has to arrive: the headline,
 * the line and the button are on the first frame; only the character
 * performs (it pops in and waves once, the bubble pops after it, six small
 * shapes fade in). No typing.
 */
export function WelcomeStep({ next, busy, canContinue }: V3StepProps) {
  const t = useT();
  const { height, fontScale } = useWindowDimensions();
  const small = height < SHORT_SCREEN || fontScale > 1.2;
  const size = small ? Math.round(HERO * 0.7) : HERO;
  const [signIn, setSignIn] = useState(false);
  const lastAdvance = useRef(0);
  const setup = t('yourPlanCare.setup', { time: t('v3.welcome.time') });
  useV3ScreenTint('lilac');

  const leaving = () => Date.now() - lastAdvance.current < v3Motion.timing.stepExit;
  const advance = () => {
    if (!canContinue || busy || leaving()) return;
    lastAdvance.current = Date.now();
    next();
  };

  return (
    <>
      <V3Body
        contentStyle={styles.content}
        footer={
          <>
            <View style={styles.chip} accessible accessibilityLabel={setup}>
              <HugeiconsIcon icon={Clock01Icon} size={20} color={v3Palette.violet} strokeWidth={2} />
              <Text style={styles.chipLabel} maxFontSizeMultiplier={v3MaxScale.chrome}>
                {setup}
              </Text>
            </View>
            <V3Button label={t('v3.welcome.cta')} onPress={advance} disabled={!canContinue || signIn} loading={busy} />
            <Pressable
              accessibilityRole="button"
              disabled={busy || signIn}
              hitSlop={6}
              onPress={() => {
                if (leaving()) return;
                void Haptics.selectionAsync();
                track('sign_in_opened', { from: 'intro' });
                setSignIn(true);
              }}
              style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
              <Text style={styles.linkLabel} maxFontSizeMultiplier={v3MaxScale.button}>
                {t('v3.welcome.signIn')}
              </Text>
            </Pressable>
          </>
        }>
        <Hero size={size} hello={t('v3.welcome.hello')} />
        <V3Display text={t('yourPlanCare.welcome')} align="center" style={styles.title} />
        <Text style={styles.sub} maxFontSizeMultiplier={v3MaxScale.body}>
          {t('yourPlanCare.promise', { duration: t('quick.minutes', { count: DAY_ONE_MINUTES }) })}
        </Text>
      </V3Body>
      <SignInSheet
        visible={signIn}
        onClose={() => setSignIn(false)}
        onSignedIn={({ email }) => {
          if (leaving()) return;
          setSignIn(false);
          if (email != null) {
            setProfileEmail(email, 'onboarding');
            track('sign_in_completed', { method: 'email', status: 'signed-in' });
          }
          advance();
        }}
      />
    </>
  );
}

/** The character: it pops in from a little smaller and lower, waves once, and the bubble and shapes follow. */
function Hero({ size, hello }: { size: number; hello: string }) {
  const reduceMotion = useReducedMotion();
  const pop = useSharedValue(0);
  const bubble = useSharedValue(0);

  useEffect(() => {
    pop.value = reduceMotion
      ? withTiming(1, { duration: v3Motion.timing.fade, reduceMotion: ReduceMotion.Never })
      : withSpring(1, { ...v3Motion.spring.pop, reduceMotion: ReduceMotion.Never });
    bubble.value = withDelay(
      BUBBLE_AT,
      reduceMotion
        ? withTiming(1, { duration: v3Motion.timing.fade, reduceMotion: ReduceMotion.Never })
        : withSpring(1, { ...v3Motion.spring.pop, reduceMotion: ReduceMotion.Never }),
    );
  }, [pop, bubble, reduceMotion]);

  const mascot = useAnimatedStyle(() => {
    const at = Math.min(Math.max(pop.value, 0), 1);
    return reduceMotion
      ? { opacity: at }
      : { opacity: at, transform: [{ translateY: (1 - pop.value) * 24 }, { scale: 0.9 + 0.1 * pop.value }] };
  });
  const saying = useAnimatedStyle(() => {
    const at = Math.min(Math.max(bubble.value, 0), 1);
    return reduceMotion ? { opacity: at } : { opacity: at, transform: [{ scale: 0.6 + 0.4 * bubble.value }] };
  });

  return (
    <View style={styles.hero}>
      {PROPS.map((prop, i) => (
        <Shape key={i} prop={prop} delay={PROPS_AT + i * PROPS_STEP} scale={size / HERO} />
      ))}
      <Animated.View style={[styles.bubble, saying]}>
        <V3Bubble text={hello} tail="bottom" style={styles.bubbleBox} />
      </Animated.View>
      <Animated.View style={mascot}>
        <V3MascotStage rig={waveRig} state="wave" size={size} surface={v3Palette.page} />
      </Animated.View>
    </View>
  );
}

function Shape({ prop, delay, scale }: { prop: Prop; delay: number; scale: number }) {
  const shown = useSharedValue(0);
  useEffect(() => {
    shown.value = withDelay(delay, withTiming(1, { duration: 180, reduceMotion: ReduceMotion.Never }));
  }, [shown, delay]);
  const fade = useAnimatedStyle(() => ({ opacity: shown.value }));
  const { kind, size, color, style } = prop;
  return (
    <Animated.View
      pointerEvents="none"
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={[styles.shape, style as object, { top: style.top * scale }, fade]}>
      {kind === 'dot' && <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color }} />}
      {kind === 'star' && (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d={SPARKLE} fill={color} />
        </Svg>
      )}
      {kind === 'squiggle' && (
        <Svg width={size} height={size * 0.6} viewBox="0 0 34 22">
          <Path d={SQUIGGLE} stroke={color} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </Svg>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  content: { justifyContent: 'center', gap: v3Space.lg, paddingTop: v3Space.lg },
  hero: { alignItems: 'center', gap: v3Space.md },
  bubble: { alignItems: 'center' },
  bubbleBox: { boxShadow: v3Shadow.small },
  shape: { position: 'absolute' },
  title: { marginTop: v3Space.sm },
  sub: { ...v3Type.bodyStrong, color: v3Palette.ink, textAlign: 'center' },
  chip: {
    alignSelf: 'center',
    maxWidth: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: v3Space.sm - 2,
    minHeight: 36,
    paddingVertical: v3Space.xs,
    paddingHorizontal: v3Space.lg,
    marginBottom: v3Space.xs,
    borderRadius: v3Radius.pill,
    backgroundColor: v3Palette.surface,
  },
  chipLabel: { ...v3Type.label, flexShrink: 1, color: v3Palette.ink, textAlign: 'center' },
  link: { minHeight: v3Size.target, alignItems: 'center', justifyContent: 'center' },
  linkLabel: { ...v3Fonts.medium(17), color: v3Palette.inkMuted, textAlign: 'center' },
  pressed: { opacity: 0.6 },
});
