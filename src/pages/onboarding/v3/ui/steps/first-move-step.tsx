import BandageIcon from '@hugeicons/core-free-icons/BandageIcon';
import Cancel01Icon from '@hugeicons/core-free-icons/Cancel01Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, AppState, BackHandler, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  ReduceMotion,
  cancelAnimation,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, ClipPath, Defs, Image as SvgImage, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { DEFAULT_PAPER, EXERCISE_PAPER, colors, fonts, stepsFor, themes } from '@/shared/config';
import { track } from '@/shared/lib/analytics';
import { useT } from '@/shared/lib/i18n';
import { MotionStage } from '@/shared/ui/motion-stage';
import { SIDE, Square } from '@/shared/ui/ref-kit';
import { ReplayMask } from '@/shared/ui/replay-mask';

import { HOLDS, TOTAL_MS, announcesAt, moveAt, resumeFrom, ringAt, type MoveState } from '../../model/hold-sequence';
import { sampleExit, sampleResult, type SampleExit } from '../../model/sample-care';
import type { V3StepProps } from '../step-props';
import { Invitation } from './hands-on-step';
import { RewardStep } from './reward-step';

const MOVE_ID = 'fascia_stretch';
const STEPS = stepsFor(MOVE_ID) ?? [];
const PAPER = EXERCISE_PAPER[MOVE_ID] ?? DEFAULT_PAPER;
const AnimatedPath = Animated.createAnimatedComponent(Path);

const TICK_MS = 100;
const FLASH_MS = 200;
const ON_TO_NEXT_MS = 500;

type Run = 'ready' | 'running' | 'finished' | 'stopped';

const sameState = (a: MoveState, b: MoveState) =>
  a.phase === b.phase && a.n === b.n && a.secondsLeft === b.secondsLeft && a.holdsDone === b.holdsDone && a.done === b.done;

export function FirstMoveStep(props: V3StepProps) {
  if (sampleResult(props.answers) === 'stopped') return <RewardStep {...props} />;
  return <GuidedMove {...props} />;
}

function GuidedMove({ answers, next, busy, startSample }: V3StepProps) {
  const t = useT();
  const reduceMotion = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [run, setRun] = useState<Run>('ready');
  const [now, setNow] = useState<MoveState>(() => moveAt(0));

  const clock = useSharedValue(0);
  const runRef = useRef<Run>('ready');
  const startedAt = useRef(0);
  const pausedAt = useRef(0);
  const holds = useRef(0);
  const announced = useRef('');
  const interval = useRef<ReturnType<typeof setInterval> | null>(null);
  const leave = useRef<ReturnType<typeof setTimeout> | null>(null);
  const leaving = useRef(false);
  const tickRef = useRef<() => void>(() => undefined);

  const choice = Array.isArray(answers.side) ? answers.side[0] : answers.side;
  const side = choice === 'left' || choice === 'right' ? choice : null;
  const bottom = Math.max(insets.bottom, 16);
  const size = Math.min(width, Math.max(0, ((height - insets.top - bottom - 260) * 4) / 3));

  const stop = () => {
    if (interval.current != null) clearInterval(interval.current);
    interval.current = null;
    cancelAnimation(clock);
  };

  const runFrom = (from: number) => {
    stop();
    startedAt.current = Date.now() - from;
    announced.current = '';
    clock.value = from;
    if (!reduceMotion) {
      clock.value = withTiming(TOTAL_MS, { duration: TOTAL_MS - from, easing: Easing.linear, reduceMotion: ReduceMotion.Never });
    }
    interval.current = setInterval(() => tickRef.current(), TICK_MS);
  };

  const setRunning = (value: Run) => {
    runRef.current = value;
    setRun(value);
  };

  const leaveWith = (reason: SampleExit) => {
    if (leaving.current || runRef.current !== (reason === 'skip' ? 'ready' : 'running')) return;
    leaving.current = true;
    const elapsed = interval.current == null ? pausedAt.current : Date.now() - startedAt.current;
    stop();
    const { patch, event } = sampleExit(reason, elapsed);
    if (reason !== 'skip') {
      setRunning(event.outcome === 'done' ? 'finished' : 'stopped');
      AccessibilityInfo.announceForAccessibility(t('v3.move.rest'));
    }
    track('onboarding_first_move', event);
    if (event.outcome !== 'done') {
      next(patch);
      return;
    }
    leave.current = setTimeout(() => {
      leave.current = null;
      next(patch);
    }, FLASH_MS + ON_TO_NEXT_MS);
  };

  const phaseLabel = (state: MoveState) =>
    state.phase === 'hold' ? t('v3.move.hold', { n: state.n, total: HOLDS }) : t('v3.move.rest');

  tickRef.current = () => {
    if (leaving.current || runRef.current !== 'running' || interval.current == null) return;
    const elapsed = Date.now() - startedAt.current;
    const state = moveAt(elapsed);
    if (reduceMotion) clock.value = Math.floor(elapsed / 1000) * 1000;
    setNow((before) => (sameState(before, state) ? before : state));
    if (state.holdsDone > holds.current) {
      holds.current = state.holdsDone;
      void (state.done
        ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
        : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium));
    }
    if (state.done) {
      leaveWith('elapsed');
      return;
    }
    const phase = `${state.phase}${state.n}:`;
    const key = phase + state.secondsLeft;
    if (announced.current === key) return;
    const changed = !announced.current.startsWith(phase);
    announced.current = key;
    if (changed) {
      AccessibilityInfo.announceForAccessibility(phaseLabel(state));
    } else if (announcesAt(state.secondsLeft)) {
      AccessibilityInfo.announceForAccessibility(t('v3.move.a11ySeconds', { count: state.secondsLeft }));
    }
  };

  const start = () => {
    if (busy || leaving.current || runRef.current !== 'ready') return;
    holds.current = 0;
    setNow(moveAt(0));
    setRunning('running');
    runFrom(0);
  };

  // The app away pauses the clock; back, the phase it was in starts again.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (next) => {
      if (leaving.current || runRef.current !== 'running') return;
      if (next === 'active') {
        if (interval.current != null) return;
        setNow(moveAt(pausedAt.current));
        runFrom(pausedAt.current);
        return;
      }
      if (interval.current == null) return;
      pausedAt.current = resumeFrom(Date.now() - startedAt.current);
      stop();
      clock.value = pausedAt.current;
    });
    return () => subscription.remove();
    // The handlers read refs; the subscription is made once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (startSample) {
      runRef.current = 'ready';
      start();
    }
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      if (runRef.current !== 'running') return false;
      leaveWith('stop');
      return true;
    });
    return () => {
      back.remove();
      stop();
      if (leave.current != null) clearTimeout(leave.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const dial = useAnimatedProps(() => {
    const fraction = Math.min(0.999, ringAt(clock.value));
    const angle = fraction * 2 * Math.PI;
    const x = 9 + 9 * Math.sin(angle);
    const y = 9 - 9 * Math.cos(angle);
    return { d: `M9 9 L9 0 A9 9 0 ${fraction > 0.5 ? 1 : 0} 1 ${x} ${y} Z` };
  });

  if (run === 'ready' && !startSample) return <Invitation start={start} skip={() => leaveWith('skip')} />;
  const holding = now.phase === 'hold' && !now.done;
  const sideLabel = side == null ? t('v3.intake.either') : t(`player.side.foot.${side}`);
  return (
    <ReplayMask style={[s.screen, { paddingTop: insets.top + 20, paddingBottom: bottom }]}>
      <View style={s.top}>
        <Square label={t('sampleCare.stop')} onPress={() => leaveWith('stop')}>
          <HugeiconsIcon icon={Cancel01Icon} size={20} strokeWidth={2} color={colors.text2} />
        </Square>
        <View style={s.dots} accessibilityElementsHidden>
          {Array.from({ length: HOLDS }, (_, i) => (
            <View key={i} style={[s.dot, i < now.holdsDone && s.done, i + 1 === now.n && holding && s.active]} />
          ))}
        </View>
        <View
          style={s.timer}
          accessible
          accessibilityRole="timer"
          accessibilityLabel={phaseLabel(now)}
          accessibilityValue={{ text: t('v3.move.a11ySeconds', { count: now.secondsLeft }) }}>
          <Text maxFontSizeMultiplier={1.4} style={s.seconds}>
            {now.secondsLeft}
          </Text>
          <Svg width={18} height={18} viewBox="0 0 18 18">
            <Circle cx={9} cy={9} r={9} fill="rgba(255,255,255,0.35)" />
            <AnimatedPath animatedProps={dial} fill="#FFFFFF" />
          </Svg>
        </View>
      </View>
      <View style={s.stage}>
        <View style={{ width: size, height: Math.round(size * 0.75) }}>
          <MotionStage
            exerciseId={MOVE_ID}
            steps={STEPS}
            width={size}
            index={holding ? 2 : 0}
            side={side}
            phase={holding ? 'pose' : 'relax'}
            reducedMotion={reduceMotion}
            active={run === 'running'}
          />
          {(['top', 'bottom'] as const).map((edge) => (
            <Svg key={edge} style={[s.fade, { [edge]: 0 }]} pointerEvents="none">
              <Defs>
                <LinearGradient id={edge} x1={0} x2={0} y1={edge === 'top' ? 0 : 1} y2={edge === 'top' ? 1 : 0}>
                  <Stop offset={0} stopColor={PAPER} />
                  <Stop offset={1} stopColor={PAPER} stopOpacity={0} />
                </LinearGradient>
              </Defs>
              <Rect width="100%" height="100%" fill={`url(#${edge})`} />
            </Svg>
          ))}
          {holding && <Grip mirror={side === 'right'} />}
        </View>
        <View style={s.line}>
          <Text style={s.side} maxFontSizeMultiplier={1.4}>
            {sideLabel}
          </Text>
          <Text style={s.cue} maxFontSizeMultiplier={1.4}>
            {t(holding ? 'v3.move.stepPull' : 'v3.move.rest')}
          </Text>
        </View>
      </View>
      <Pressable accessibilityRole="button" style={({ pressed }) => [s.pain, pressed && s.pressed]} onPress={() => leaveWith('pain')}>
        <HugeiconsIcon icon={BandageIcon} color={colors.text} size={20} strokeWidth={2} />
        <Text style={s.label} maxFontSizeMultiplier={1.4}>
          {t('sampleCare.pain')}
        </Text>
      </Pressable>
    </ReplayMask>
  );
}

function Grip({ mirror }: { mirror: boolean }) {
  const image = STEPS[2]?.image;
  if (image == null) return null;
  return (
    <Svg width="100%" height="100%" viewBox="0 0 402 301.5" style={[StyleSheet.absoluteFill, mirror && s.mirror]} pointerEvents="none">
      <Defs>
        <ClipPath id="grip">
          <Circle cx={335} cy={248} r={42} />
        </ClipPath>
      </Defs>
      <Path d="M354 145L335 248" stroke="white" strokeWidth={4.4} />
      <Path d="M354 145L335 248" stroke="#8167D3" strokeWidth={1.8} />
      <Circle cx={354} cy={145} r={5.6} stroke="white" strokeWidth={2.7} fill="#5838C9" />
      <SvgImage x={-373} y={-42} width={804} height={603} href={image} clipPath="url(#grip)" />
      <Circle cx={335} cy={248} r={42} stroke="white" strokeWidth={4} fill="none" />
    </Svg>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PAPER },
  stage: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  fade: { position: 'absolute', left: 0, right: 0, height: 28 },
  mirror: { transform: [{ scaleX: -1 }] },
  top: { paddingHorizontal: SIDE, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dots: {
    position: 'absolute',
    left: '40%',
    right: '40%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#DBD7E4' },
  active: { backgroundColor: themes.light.colors.accent },
  done: { backgroundColor: '#AB9ADD' },
  timer: {
    minWidth: 92,
    height: 40,
    borderRadius: 14,
    borderCurve: 'continuous',
    backgroundColor: 'rgba(60,60,67,0.45)',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  seconds: { ...fonts.semibold(18), color: '#FFFFFF', fontVariant: ['tabular-nums'] },
  line: { alignItems: 'center', gap: 6, marginTop: 18, paddingHorizontal: SIDE },
  side: { ...fonts.semibold(17), color: themes.light.colors.accent, textAlign: 'center', paddingVertical: 3 },
  cue: { ...fonts.medium(19), lineHeight: 25, color: themes.light.colors.text, textAlign: 'center' },
  pain: {
    minHeight: 48,
    paddingHorizontal: 20,
    borderRadius: 24,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.separator,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    alignSelf: 'center',
  },
  label: { ...fonts.semibold(17), color: colors.text },
  pressed: { opacity: 0.6 },
});
