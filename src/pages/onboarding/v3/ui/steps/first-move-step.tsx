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
  const top = insets.top + 6;
  const bottom = Math.max(16, insets.bottom);
  const space = height - top - bottom;
  const compact = space < 720;
  const ratio = (ready ? 275 : 295) / 370;
  const artWidth = Math.min(width - 32, 460, Math.max(200, (space - (compact ? 380 : 450)) / ratio));
  const artHeight = Math.round(artWidth * ratio);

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
            <View style={[s.progress, { width: `${100 * (position.at - 1) / Math.max(position.of - 1, 1)}%` }]} />
          </View>
        </View>
      ) : (
        <View style={[s.row, s.timerNav]}>
          <CircleButton onPress={openExit} />
          <Text style={s.header} accessibilityRole="header" maxFontSizeMultiplier={1.5}>{t('sampleCare.stretch')}</Text>
          <View style={s.spacer} />
        </View>
      )}
      <Animated.View key={ready ? 'setup' : 'timer'} entering={ready ? undefined : reduced ? fade : enter} style={s.fill}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>
          {ready && (
            <View style={[s.row, { marginTop: compact ? 16 : 29 }]}>
              <Text style={s.headline} accessibilityRole="header">
                {t('sampleCare.stretch')}
              </Text>
              <Text style={s.duration}>{t('sampleCare.duration')}</Text>
            </View>
          )}
          <View style={{ marginTop: compact ? 16 : ready ? 26 : 32, marginBottom: compact ? 16 : ready ? 23 : 27 }}>
            <StretchArt width={artWidth} height={artHeight} clock={display} holding={holding} animate={!ready && !reduced && focused}
              ready={ready} playing={!paused} side={side === 'left' || side === 'right' ? side : null} />
          </View>
          {ready ? (
            <View style={{ gap: compact ? 12 : 17 }}>
              {instructions.map((text, i) => (
                <View key={text} style={s.instruction}>
                  <View style={s.number}><Text style={s.digit} maxFontSizeMultiplier={1.4}>{i + 1}</Text></View>
                  <Text style={s.step}>{text}</Text>
                </View>
              ))}
              <Text style={[s.body, s.caution]}>{t('sampleCare.cautionNow')}</Text>
            </View>
          ) : (
            <>
              <StretchProgress clock={display} left={frame.left} />
              <View style={[s.row, { marginTop: compact ? 18 : 37 }]}>
                <View style={s.phase}>
                  <Text style={s.label}>{label}</Text>
                  <Animated.Text key={title} entering={reduced ? fade : rise} style={s.headline}>{title}</Animated.Text>
                </View>
                <StretchDial clock={display} frame={frame} label={label} />
              </View>
              <Text style={[s.body, { marginTop: compact ? 12 : 18 }]}>{cue}</Text>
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
            <Animated.View entering={reduced ? fade : slide} style={[s.sheet, { maxHeight: height - top, paddingBottom: bottom + 12 }]}>
              <View style={s.grabber} />
              <ScrollView>
                <View style={s.row}>
                  <Text style={s.question} accessibilityRole="header">{t('sampleCare.endQuestion')}</Text>
                  <Pressable accessibilityRole="button" onPress={pause} style={({ pressed }) => [s.close, pressed && s.pressed]}>
                    <Text style={s.closeLabel}>{t('common.close')}</Text>
                  </Pressable>
                </View>
                <Text style={s.explanation}>{t('sampleCare.lower')}</Text>
              </ScrollView>
              <View style={s.sheetActions}>
                <Action kind="end" label={t('sampleCare.end')} onPress={finish} reduced={reduced} />
                <Action kind="pain" label={t('sampleCare.painStop')} onPress={pain} />
                <Action kind="keep" label={t('player.close.keepGoing')} onPress={resume} />
              </View>
            </Animated.View>
          </ReplayMask>
        </Modal>
      )}
    </ReplayMask>
  );
}

function CircleButton({ back, onPress }: { back?: boolean; onPress: () => void }) {
  const t = useT();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={t(back ? 'common.back' : 'sampleCare.end')}
      style={({ pressed }) => [s.circle, back && s.outline, pressed && s.pressed]} onPress={onPress}>
      <HugeiconsIcon icon={back ? ArrowLeft01Icon : Cancel01Icon} size={back ? 21 : 25} color="#F5F5F7" />
    </Pressable>
  );
}

function Action({ kind = 'white', onPress, label, icon, reduced = true }: {
  kind?: 'start' | 'text' | 'white' | 'end' | 'pain' | 'keep';
  label: string;
  onPress: () => void;
  icon?: typeof PlayIcon;
  reduced?: boolean;
}) {
  const pressed = useSharedValue(0);
  const feedback = useAnimatedStyle(() => reduced
    ? { opacity: 1 - 0.28 * pressed.value }
    : { transform: [{ scale: 1 - 0.03 * pressed.value }] });
  const press = (value: number) => pressed.set(withTiming(value, { duration: 110, easing: ease }));
  return (
    <AnimatedPressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
      onPressIn={() => press(1)} onPressOut={() => press(0)} style={[s.button, s[kind], feedback]}>
      {icon && <HugeiconsIcon icon={icon} size={19} color="#171619" />}
      <Text maxFontSizeMultiplier={1.5} style={[s.cta, kind === 'text' && s.link, kind === 'start' && s.startLabel,
        kind === 'end' && s.endLabel, kind === 'pain' && s.painLabel]}>{label}</Text>
      {kind === 'start' && <HugeiconsIcon icon={PlayIcon} size={18} strokeWidth={2} color="#162828" />}
    </AnimatedPressable>
  );
}

const text = '#F5F5F7';
const secondary = '#BFBCC9';
const ink = '#201C32';

const s = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 16, backgroundColor: '#211D30' },
  fill: { flex: 1 },
  blocked: { flexGrow: 1, justifyContent: 'center', gap: 16 },
  scroll: { paddingBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, justifyContent: 'space-between' },
  nav: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  timerNav: { marginHorizontal: -11 },
  track: { flex: 1, height: 3, borderRadius: 2, backgroundColor: '#40394E', overflow: 'hidden' },
  progress: { height: 3, borderRadius: 2, backgroundColor: mint },
  circle: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  outline: { borderColor: '#98989F', borderWidth: 1 },
  spacer: { width: 44 },
  header: { ...fonts.semibold(18, -0.55), lineHeight: 24, textAlign: 'center', color: text, flex: 1 },
  headline: { ...fonts.display(31, -1.1), lineHeight: 37, color: text, flexShrink: 1 },
  duration: { ...fonts.regular(18, -0.45), lineHeight: 24, color: mint, marginTop: 5 },
  instruction: { flexDirection: 'row', gap: 11, alignItems: 'center' },
  number: { width: 28, height: 28, borderRadius: 14, borderWidth: 1, borderColor: '#98989F', alignItems: 'center', justifyContent: 'center' },
  digit: { ...fonts.regular(15), color: text },
  step: { ...fonts.regular(18, -0.5), color: text, lineHeight: 24, flex: 1 },
  caution: { ...fonts.regular(17, -0.42), marginTop: 2, lineHeight: 23 },
  body: { ...fonts.regular(18, -0.5), lineHeight: 25, color: secondary },
  label: { ...fonts.regular(17, -0.42), color: mint, lineHeight: 23 },
  phase: { flex: 1, gap: 5 },
  actions: { gap: 6 },
  button: { alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, borderRadius: 40, minHeight: 52 },
  white: { backgroundColor: '#FFF', paddingHorizontal: 24 },
  start: { minWidth: 112, paddingHorizontal: 21, minHeight: 50, gap: 12, backgroundColor: mint, justifyContent: 'space-between' },
  text: { minHeight: 44, flexShrink: 1 },
  end: { backgroundColor: ink, paddingHorizontal: 16 },
  keep: { backgroundColor: '#F5F2F7', paddingHorizontal: 16 },
  pain: { paddingHorizontal: 16 },
  cta: { ...fonts.medium(18, -0.5), color: '#171619', textAlign: 'center', flexShrink: 1 },
  link: { ...fonts.regular(17, -0.42), color: text },
  startLabel: { color: '#162828' },
  endLabel: { color: '#FFF' },
  painLabel: { color: ink },
  pressed: { opacity: 0.74 },
  modal: { flex: 1, justifyContent: 'flex-end' },
  veil: { ...StyleSheet.absoluteFill, backgroundColor: '#05031280' },
  sheet: {
    borderTopLeftRadius: 32, borderTopRightRadius: 32, backgroundColor: '#FFFEFC', overflow: 'hidden',
    paddingHorizontal: 21, paddingTop: 13,
  },
  grabber: { alignSelf: 'center', width: 43, height: 5, borderRadius: 3, backgroundColor: '#D4D1DA', marginBottom: 19 },
  question: { ...fonts.bold(23, -0.85), lineHeight: 29, color: ink, flex: 1 },
  close: { minHeight: 44, minWidth: 44, maxWidth: '40%', justifyContent: 'center', alignItems: 'flex-end' },
  closeLabel: { ...fonts.regular(17, -0.42), color: ink },
  explanation: { ...fonts.regular(17, -0.42), color: '#605C6C', lineHeight: 24, marginTop: 8 },
  sheetActions: { marginTop: 25, gap: 12 },
});
