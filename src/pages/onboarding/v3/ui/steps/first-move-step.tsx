import ArrowLeft01Icon from '@hugeicons/core-free-icons/ArrowLeft01Icon';
import Cancel01Icon from '@hugeicons/core-free-icons/Cancel01Icon';
import PauseIcon from '@hugeicons/core-free-icons/PauseIcon';
import PlayIcon from '@hugeicons/core-free-icons/PlayIcon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useIsFocused } from 'expo-router';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo, AppState, BackHandler, Modal, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions,
} from 'react-native';
import Animated, {
  Easing, FadeIn, FadeInDown, FadeInRight, ReduceMotion, SlideInDown, cancelAnimation, useAnimatedReaction,
  useAnimatedStyle, useDerivedValue, useReducedMotion, useSharedValue, withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { fonts } from '@/shared/config';
import { track } from '@/shared/lib/analytics';
import { useT } from '@/shared/lib/i18n';
import { ReplayMask } from '@/shared/ui/replay-mask';

import { HOLDS, TOTAL_MS, announcesAt, resumeFrom } from '../../model/hold-sequence';
import type { SampleExit } from '../../model/sample-care';
import type { V3StepProps } from '../step-props';
import { canStretch, finishStretch, stretchFrame } from './first-move';
import { StretchArt, StretchDial, StretchProgress, mint } from './first-move-art';

const ease = Easing.bezier(0.23, 1, 0.32, 1);
const enter = FadeInRight.duration(290).easing(ease).withInitialValues({ transform: [{ translateX: 16 }] });
const rise = FadeInDown.duration(220).easing(ease).withInitialValues({ transform: [{ translateY: 14 }] });
const slide = SlideInDown.duration(360).easing(Easing.bezier(0.32, 0.72, 0, 1));
const fade = FadeIn.duration(150);
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
type Run = 'ready' | 'running' | 'paused' | 'exit' | 'leaving';

export function FirstMoveStep(page: V3StepProps) {
  const t = useT();
  const insets = useSafeAreaInsets();
  if (!canStretch(page.answers)) {
    return (
      <ReplayMask style={[s.screen, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 8 }]}>
        <CircleButton back onPress={page.back} />
        <ScrollView contentContainerStyle={s.blocked}>
          <Text style={s.headline} accessibilityRole="header">{t('v3.intake.result.skipped')}</Text>
          <Text style={s.body}>{t('restCare.safety')}</Text>
        </ScrollView>
        <Action label={t('player.close.keepGoing')} onPress={() => page.next()} />
      </ReplayMask>
    );
  }
  return <GuidedMove {...page} />;
}

function GuidedMove({ answers, next, back, position, busy }: V3StepProps) {
  const t = useT();
  const focused = useIsFocused();
  const motionSetting = useReducedMotion();
  const [reduced, setReduced] = useState(motionSetting);
  const [run, setRun] = useState<Run>('ready');
  const [elapsed, setElapsed] = useState(0);
  const clock = useSharedValue(0);
  const display = useDerivedValue(() => reduced ? Math.floor(clock.value / 1000) * 1000 : clock.value);
  const frame = stretchFrame(elapsed);
  const { done, holding, n, holdsDone, secondsLeft } = frame;
  const paused = run === 'paused' || run === 'exit';
  const ready = run === 'ready';
  const leaving = useRef(false);
  const completed = useRef(0);
  const side = Array.isArray(answers.side) ? answers.side[0] : answers.side;
  const label = done ? t('sampleCare.complete') : holding ? t('v3.move.hold', { n, total: HOLDS }) : t('sampleCare.release');
  const title = t(done ? 'sampleCare.allDone' : paused ? 'sampleCare.paused' : holding ? 'sampleCare.hold' : 'sampleCare.letGo');
  const cue = t(done ? 'sampleCare.lower' : !holding ? 'sampleCare.relax' : side === 'left' ? 'sampleCare.archLeft'
    : side === 'right' ? 'sampleCare.archRight' : 'sampleCare.arch');
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const top = insets.top >= 44 ? Math.max(58, insets.top) : insets.top + 8;
  const bottom = Math.max(16, insets.bottom + 8);
  const space = height - top - bottom;
  const compact = space < 710;
  const artWidth = Math.min(width - 36, 460, Math.max(216, (space - (compact ? 388 : 465)) * 354 / 279));

  useEffect(() => {
    let current = true;
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', (value) => {
      current = false;
      setReduced(value);
    });
    void AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (current) setReduced(value);
    }).catch(() => {});
    return () => { current = false; subscription.remove(); };
  }, []);

  useAnimatedReaction(
    () => Math.floor(clock.value / 1000),
    (value, previous) => {
      if (value !== previous) scheduleOnRN(setElapsed, value * 1000);
    },
  );

  useLayoutEffect(() => {
    if (run !== 'running' || done) return;
    const sync = () => {
      cancelAnimation(clock);
      const from = clock.get();
      if (!focused || AppState.currentState !== 'active') {
        clock.set(resumeFrom(from));
        return;
      }
      clock.set(withTiming(TOTAL_MS, { duration: TOTAL_MS - from, easing: Easing.linear, reduceMotion: ReduceMotion.Never }));
    };
    sync();
    const subscription = AppState.addEventListener('change', sync);
    return () => {
      subscription.remove();
      cancelAnimation(clock);
    };
  }, [focused, run, done, clock]);

  useEffect(() => {
    if (!focused || run !== 'running' || AppState.currentState !== 'active') return;
    if (holdsDone > completed.current) {
      completed.current = holdsDone;
      void (done ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
        : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium));
    }
    if (done || elapsed === resumeFrom(elapsed)) {
      AccessibilityInfo.announceForAccessibility(done ? cue : holding ? label : t('v3.move.rest'));
    } else if (announcesAt(secondsLeft)) {
      AccessibilityInfo.announceForAccessibility(t('v3.move.a11ySeconds', { count: secondsLeft }));
    }
  }, [focused, run, elapsed, done, holdsDone, holding, secondsLeft, label, cue, t]);

  useEffect(() => {
    if (!focused || ready) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!leaving.current) setRun('exit');
      return true;
    });
    return () => subscription.remove();
  }, [focused, ready]);

  const leave = (reason: SampleExit) => {
    if (busy || leaving.current) return;
    leaving.current = true;
    cancelAnimation(clock);
    const { event, patch } = finishStretch(reason, clock.get());
    setRun('leaving');
    track('onboarding_first_move', event);
    next(patch);
  };

  if (run === 'leaving') return <View style={s.screen} />;
  const instructions = [
    t(side === 'left' ? 'v3.move.stepLeft' : side === 'right' ? 'v3.move.stepRight' : 'v3.move.stepAny'),
    t('sampleCare.pull'),
    t('sampleCare.feel'),
  ];
  const pain = () => leave('pain');
  const finish = () => leave(done ? 'elapsed' : 'stop');
  const pause = () => setRun('paused');
  const resume = () => { if (!busy && !leaving.current) setRun('running'); };
  const openExit = () => setRun('exit');

  return (
    <ReplayMask style={[s.screen, { paddingTop: top, paddingBottom: bottom }]}>
      {ready ? (
        <View style={s.nav}>
          <CircleButton back onPress={back} />
          <View accessible accessibilityRole="progressbar" accessibilityValue={{ min: 1, now: position.at, max: position.of }} style={s.track}>
            <Svg width={`${100 * (position.at - 1) / Math.max(position.of - 1, 1)}%`} height={3}>
              <Defs>
                <LinearGradient id="stretch" x1="0%" x2="100%" y1="0%" y2="0%">
                  <Stop offset="0%" stopColor="#40D9BB" />
                  <Stop offset="100%" stopColor="#88EEEC" />
                </LinearGradient>
              </Defs>
              <Rect width="100%" height={3} rx={1.5} fill="url(#stretch)" />
            </Svg>
          </View>
        </View>
      ) : (
        <View style={s.row}>
          <CircleButton onPress={openExit} />
          <Text style={s.header} accessibilityRole="header">{t('sampleCare.stretch')}</Text>
          <View style={s.spacer} />
        </View>
      )}
      <Animated.View key={ready ? 'setup' : 'timer'} entering={ready ? undefined : reduced ? fade : enter} style={s.fill}>
        <ScrollView style={s.viewport} showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>
          {ready && (
            <View style={s.row}>
              <Text style={s.title} accessibilityRole="header" adjustsFontSizeToFit minimumFontScale={0.8} numberOfLines={2}>
                {t('sampleCare.stretch')}
              </Text>
              <Text style={s.duration}>{t('sampleCare.duration')}</Text>
            </View>
          )}
          <View style={{ marginTop: ready || compact ? 18 : 32, marginBottom: ready || compact ? 18 : 37 }}>
            <StretchArt width={artWidth} clock={display} frame={frame} animate={!ready && !reduced && focused} />
          </View>
          {ready ? (
            <>
              {instructions.map((text, i) => (
                <View key={text} style={s.instruction}>
                  <View style={s.number}><Text style={s.digit} maxFontSizeMultiplier={1.4}>{i + 1}</Text></View>
                  <Text style={s.step}>{text}</Text>
                </View>
              ))}
              <Text style={[s.body, s.caution]}>{t('sampleCare.cautionNow')}</Text>
            </>
          ) : (
            <>
              <StretchProgress clock={display} left={frame.left} />
              <View style={[s.row, { marginTop: compact ? 18 : 34 }]}>
                <View style={s.phase}>
                  <Text style={s.label}>{label}</Text>
                  <Animated.Text key={title} entering={reduced ? fade : rise} style={s.headline}
                    adjustsFontSizeToFit minimumFontScale={0.75} numberOfLines={2}>{title}</Animated.Text>
                </View>
                <StretchDial clock={display} frame={frame} label={label} />
              </View>
              <Text style={[s.body, { marginTop: compact ? 12 : 22 }]}>{cue}</Text>
            </>
          )}
        </ScrollView>
        {ready ? (
          <View style={s.row}>
            <Action kind="text" label={t('v3.move.skip')} onPress={() => leave('skip')} />
            <Action kind="start" label={t('v3.move.cta')} onPress={resume} reduced={reduced} />
          </View>
        ) : done ? <Action label={t('v3.move.finish')} onPress={finish} reduced={reduced} /> : (
          <View style={s.actions}>
            <Action label={t(paused ? 'player.cta.resume' : 'player.cta.pause')} icon={paused ? PlayIcon : PauseIcon}
              onPress={paused ? resume : pause} reduced={reduced} />
            <Action kind="text" label={t('sampleCare.painStop')} onPress={pain} />
          </View>
        )}
      </Animated.View>
      {run === 'exit' && (
        <Modal transparent visible onRequestClose={pause} statusBarTranslucent navigationBarTranslucent>
          <ReplayMask style={s.modal} accessibilityViewIsModal onAccessibilityEscape={pause}>
            <Animated.View entering={FadeIn.duration(200)} style={s.veil}>
              <Pressable accessible={false} style={s.fill} onPress={pause} />
            </Animated.View>
            <Animated.View entering={reduced ? fade : slide} style={[s.sheet, { maxHeight: height - top }]}>
              <ScrollView contentContainerStyle={[s.sheetBody, { paddingBottom: bottom }]}>
                <View style={s.grabber} />
                <View style={s.row}>
                  <Text style={s.question} accessibilityRole="header">{t('sampleCare.endQuestion')}</Text>
                  <CircleButton close onPress={pause} />
                </View>
                <Text style={s.body}>{t('sampleCare.lower')}</Text>
                <Action label={t('sampleCare.end')} onPress={finish} reduced={reduced} />
                <Action kind="text" label={t('sampleCare.painStop')} onPress={pain} />
                <Action kind="text" label={t('player.close.keepGoing')} onPress={resume} />
              </ScrollView>
            </Animated.View>
          </ReplayMask>
        </Modal>
      )}
    </ReplayMask>
  );
}

function CircleButton({ back, close, onPress }: { back?: boolean; close?: boolean; onPress: () => void }) {
  const t = useT();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={t(back ? 'common.back' : close ? 'common.close' : 'sampleCare.end')}
      style={({ pressed }) => [s.circle, pressed && s.pressed]} onPress={onPress}>
      <HugeiconsIcon icon={back ? ArrowLeft01Icon : Cancel01Icon} size={23} color="#FFF" />
    </Pressable>
  );
}

function Action({ kind = 'white', onPress, label, icon, reduced = true }: {
  kind?: 'start' | 'text' | 'white';
  label: string;
  onPress: () => void;
  icon?: typeof PlayIcon;
  reduced?: boolean;
}) {
  const pressed = useSharedValue(0);
  const feedback = useAnimatedStyle(() => reduced
    ? { opacity: 1 - 0.28 * pressed.value }
    : { transform: [{ scale: 1 - 0.03 * pressed.value }] });
  const press = (value: number) => pressed.set(withTiming(value, { duration: 130, easing: ease }));
  return (
    <AnimatedPressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
      onPressIn={() => press(1)} onPressOut={() => press(0)} style={[s.button, s[kind], feedback]}>
      {icon && <HugeiconsIcon icon={icon} size={21} color="#131517" />}
      <Text maxFontSizeMultiplier={1.5} style={kind === 'text' ? s.link : [s.cta, kind === 'start' && s.startLabel]}>{label}</Text>
      {kind === 'start' && <HugeiconsIcon icon={PlayIcon} size={18} color="#102422" />}
    </AnimatedPressable>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 24, backgroundColor: '#1B1C1E' },
  fill: { flex: 1 },
  viewport: { marginHorizontal: -6 },
  blocked: { flexGrow: 1, justifyContent: 'center', gap: 16 },
  scroll: { paddingBottom: 12, paddingHorizontal: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, justifyContent: 'space-between' },
  nav: { flexDirection: 'row', height: 48, alignItems: 'center', gap: 14, marginHorizontal: -8, marginBottom: 18 },
  track: { flex: 1, height: 3, borderRadius: 2, marginRight: 56, backgroundColor: '#393B3D', overflow: 'hidden' },
  circle: {
    width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center',
    borderColor: '#FFFFFF29', borderWidth: 1, backgroundColor: '#1B1C1E52',
  },
  spacer: { width: 44 },
  header: { ...fonts.medium(19, -0.63), lineHeight: 24, textAlign: 'center', color: '#FFF', flex: 1 },
  title: { ...fonts.display(33, -1.9), lineHeight: 35, color: '#FFF', flex: 1 },
  duration: { ...fonts.regular(15, -0.25), color: mint },
  instruction: { flexDirection: 'row', gap: 14, alignItems: 'center', paddingVertical: 11 },
  number: { width: 29, height: 29, borderRadius: 15, borderWidth: 1, borderColor: '#FFFFFF44', alignItems: 'center', justifyContent: 'center' },
  digit: { ...fonts.medium(14), color: '#E1E2E3' },
  step: { ...fonts.regular(17, -0.42), color: '#E1E2E3', lineHeight: 23, flex: 1 },
  caution: { marginTop: 17 },
  body: { ...fonts.regular(17, -0.42), lineHeight: 24, color: '#B9BBBD' },
  label: { ...fonts.regular(17, -0.42), color: mint, lineHeight: 23 },
  phase: { flex: 1, gap: 6 },
  headline: { ...fonts.display(39, -1.9), lineHeight: 42, color: '#FFF' },
  actions: { gap: 7 },
  button: { alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, borderRadius: 40 },
  white: { backgroundColor: '#FCFCFA', minHeight: 55, paddingHorizontal: 24 },
  start: { minWidth: 131, paddingLeft: 24, paddingRight: 20, minHeight: 52, gap: 27, backgroundColor: mint, justifyContent: 'space-between' },
  text: { minHeight: 44, flexShrink: 1 },
  link: { ...fonts.regular(17, -0.42), textAlign: 'center', color: '#FFF', flexShrink: 1 },
  cta: { ...fonts.medium(17, -0.42), color: '#131517', textAlign: 'center', flexShrink: 1 },
  startLabel: { color: '#102422' },
  pressed: { opacity: 0.74 },
  modal: { flex: 1, justifyContent: 'flex-end' },
  veil: { ...StyleSheet.absoluteFill, backgroundColor: '#00000088' },
  sheet: { borderTopLeftRadius: 32, borderTopRightRadius: 32, backgroundColor: '#262729', overflow: 'hidden' },
  sheetBody: { paddingHorizontal: 21, paddingTop: 12, gap: 12 },
  grabber: { alignSelf: 'center', width: 38, height: 5, borderRadius: 3, backgroundColor: '#FFFFFF4A', marginBottom: 12 },
  question: { ...fonts.regular(24, -0.84), color: '#FFF', flex: 1 },
});
