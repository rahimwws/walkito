import InformationCircleIcon from '@hugeicons/core-free-icons/InformationCircleIcon';
import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { AccessibilityInfo, AppState, Modal, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  LinearTransition,
  ReduceMotion,
  ZoomIn,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { track } from '@/shared/lib/analytics';
import { stepsFor, v3Fonts, v3MaxScale, v3Motion, v3Palette, v3Radius, v3Size, v3Space, v3Type } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { FluentIcon } from '@/shared/ui/fluent-icon';
import { StepStage, useStepCycle } from '@/shared/ui/step-photos';
import { V3Button } from '@/shared/ui/v3/button';
import { V3Body, useV3ScreenTint } from '@/shared/ui/v3/screen';

import { HOLDS, TOTAL_MS, announcesAt, moveAt, resumeFrom, ringAt, type MoveState } from '../../model/hold-sequence';
import { sampleExit, sampleResult, type SampleExit } from '../../model/sample-care';
import type { V3StepProps } from '../step-props';
import { RewardStep } from './reward-step';

const MOVE_ID = 'fascia_stretch';

const DOT = 44;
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

function GuidedMove({ answers, next, busy }: V3StepProps) {
  const t = useT();
  const reduceMotion = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [run, setRun] = useState<Run>('ready');
  const [now, setNow] = useState<MoveState>(() => moveAt(0));
  const [why, setWhy] = useState(false);
  useV3ScreenTint('butter');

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

  const bottom = Math.max(insets.bottom, v3Space.lg);
  const usableHeight = height - insets.top - bottom;
  const compact = usableHeight < 680;
  const pictureHeight = compact ? v3Size.statPicture : usableHeight * (run === 'ready' ? 0.23 : 0.3);
  const picture = Math.min(width - 2 * v3Space.gutter, Math.round(pictureHeight * 4 / 3));
  const side = typeof answers.side === 'string' ? answers.side : Array.isArray(answers.side) ? answers.side[0] : undefined;
  const stepOne = side === 'left' ? t('v3.move.stepLeft') : side === 'right' ? t('v3.move.stepRight') : t('v3.move.stepAny');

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

  useEffect(() => {
    if (!leaving.current || leave.current != null) return;
    leaving.current = false;
    setRunning('ready');
  }, [answers]);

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
    scroll.current?.scrollTo({ y: 0, animated: false });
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

  // The photographs: the start and the stretch in turn while it waits, the
  // stretch for a hold and the start for the rest between.
  const holding = run === 'running' && now.phase === 'hold';
  const stepCount = stepsFor(MOVE_ID)?.length ?? 0;
  const { index: stepIndex, select: selectStep } = useStepCycle(stepCount, {
    running: run === 'ready',
    intervalMs: 3000,
  });

  useEffect(
    () => () => {
      stop();
      if (leave.current != null) clearTimeout(leave.current);
    },
    // Cleanup only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const remaining = useAnimatedStyle(() => ({ transform: [{ scaleX: ringAt(clock.value) }] }));

  const picked = run !== 'ready';
  const dotIndex = Math.min(now.holdsDone, HOLDS - 1);
  const pose = !picked ? stepIndex : holding && stepCount > 1 ? stepCount - 1 : 0;
  const phase = phaseLabel(now);

  return (
    <>
      <V3Body
        masked
        scrollRef={scroll}
        contentStyle={styles.content}
        footer={
          run === 'ready' ? (
            <>
              <Text style={styles.safety} maxFontSizeMultiplier={v3MaxScale.body}>
                {t('sampleCare.caution')}
              </Text>
              <V3Button label={t('v3.move.cta')} onPress={start} loading={busy} />
              <V3Button label={t('v3.move.skip')} variant="ghost" disabled={busy} onPress={() => leaveWith('skip')} />
            </>
          ) : run === 'running' ? (
            <>
              <V3Button label={t('sampleCare.stop')} haptic="none" onPress={() => leaveWith('stop')} />
              <V3Button label={t('sampleCare.pain')} variant="secondary" haptic="none" onPress={() => leaveWith('pain')} />
            </>
          ) : (
            <View style={styles.finished}>
              <Text style={styles.finishedLabel} maxFontSizeMultiplier={v3MaxScale.button}>
                {t('v3.move.rest')}
              </Text>
            </View>
          )
        }>
        {!picked && (
          <Animated.View exiting={FadeOut.duration(v3Motion.timing.fade).reduceMotion(ReduceMotion.System)} style={styles.head}>
            <View style={styles.chip}>
              <FluentIcon name="timer" size={20} />
              <Text style={styles.chipText} maxFontSizeMultiplier={v3MaxScale.chrome}>
                {t('sampleCare.preview')}
              </Text>
            </View>
            <View style={styles.titleRow}>
              <Text accessibilityRole="header" style={[styles.title, compact && v3Type.heading]} maxFontSizeMultiplier={v3MaxScale.title}>
                {t('sampleCare.stretch')}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('v3.move.why')}
                hitSlop={10}
                onPress={() => setWhy(true)}
                style={styles.info}>
                <HugeiconsIcon icon={InformationCircleIcon} size={24} color={v3Palette.inkMuted} strokeWidth={1.8} />
              </Pressable>
            </View>
          </Animated.View>
        )}

        <Animated.View
          layout={LinearTransition.duration(v3Motion.timing.fade).reduceMotion(ReduceMotion.System)}
          accessibilityElementsHidden={picked}
          importantForAccessibility={picked ? 'no-hide-descendants' : 'auto'}
          style={styles.picture}>
          <StepStage
            exerciseId={MOVE_ID}
            index={pose}
            onSelect={selectStep}
            width={picture}
            side={side === 'left' || side === 'right' ? side : null}
            caption={false}
            controls={!picked}
          />
        </Animated.View>

        {!picked && (
          <Animated.View exiting={FadeOut.duration(v3Motion.timing.fade).reduceMotion(ReduceMotion.System)} style={styles.steps}>
            {[stepOne, t('v3.move.stepPull'), t('v3.move.stepFeel')].map((text, i) => (
              <View key={i} style={styles.step}>
                <View style={styles.number}>
                  <Text style={styles.numberText} maxFontSizeMultiplier={v3MaxScale.chrome}>
                    {i + 1}
                  </Text>
                </View>
                <Text style={styles.stepText} maxFontSizeMultiplier={v3MaxScale.body}>
                  {text}
                </Text>
              </View>
            ))}
          </Animated.View>
        )}

        {picked && run !== 'stopped' && (
          <Animated.View
            entering={ZoomIn.duration(v3Motion.timing.stepEnter).reduceMotion(ReduceMotion.System)}
            style={styles.running}>
            <View
              accessible
              accessibilityRole="timer"
              accessibilityLabel={run === 'finished' ? t('v3.move.rest') : phase}
              accessibilityValue={run === 'running' ? { text: t('v3.move.a11ySeconds', { count: now.secondsLeft }) } : undefined}
              style={styles.timer}>
              <View style={styles.inside}>
                {run === 'finished' ? (
                  <Animated.View entering={ZoomIn.duration(FLASH_MS).reduceMotion(ReduceMotion.System)}>
                    <HugeiconsIcon icon={Tick02Icon} size={64} color={v3Palette.violet} strokeWidth={3} />
                  </Animated.View>
                ) : (
                  <>
                    <Text style={styles.seconds} maxFontSizeMultiplier={v3MaxScale.display}>
                      {now.secondsLeft}
                    </Text>
                    <Text style={styles.phase} maxFontSizeMultiplier={v3MaxScale.title}>
                      {phase}
                    </Text>
                  </>
                )}
              </View>
              <View style={styles.track}>
                <Animated.View style={[styles.bar, remaining]} />
              </View>
            </View>

            <View style={styles.dots} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              {Array.from({ length: HOLDS }, (_, i) =>
                i < now.holdsDone ? (
                  <View key={`done${i}`} style={[styles.dot, styles.dotDone]}>
                    <HugeiconsIcon icon={Tick02Icon} size={22} color={v3Palette.onViolet} strokeWidth={3} />
                  </View>
                ) : (
                  <View key={i} style={[styles.dot, i === dotIndex && holding ? styles.dotNow : styles.dotNext]}>
                    {i === dotIndex && holding && <FluentIcon name="foot" size={22} />}
                  </View>
                ),
              )}
            </View>
            {holding && (
              <Animated.Text entering={FadeIn.duration(v3Motion.timing.fade).reduceMotion(ReduceMotion.System)} style={styles.cue} maxFontSizeMultiplier={v3MaxScale.body}>
                {t('v3.move.stepPull')}
              </Animated.Text>
            )}
          </Animated.View>
        )}
      </V3Body>

      <Modal visible={why} transparent animationType="fade" onRequestClose={() => setWhy(false)}>
        <Pressable accessibilityRole="button" accessibilityLabel={t('common.close')} style={styles.scrim} onPress={() => setWhy(false)}>
          <View style={styles.sheet}>
            <ScrollView>
              <Text style={styles.why} maxFontSizeMultiplier={v3MaxScale.body}>
                {t('v3.move.why')}
              </Text>
            </ScrollView>
            <V3Button label={t('common.done')} variant="secondary" size="small" onPress={() => setWhy(false)} />
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: v3Space.xs, gap: v3Space.sm },
  head: { gap: v3Space.sm },
  chip: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: v3Space.sm - 2,
    minHeight: 36,
    paddingHorizontal: v3Space.md + 2,
    borderRadius: v3Radius.pill,
    backgroundColor: v3Palette.surface,
  },
  chipText: { ...v3Type.label, flexShrink: 1, color: v3Palette.ink },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: v3Space.xs },
  title: { ...v3Type.title, flex: 1, color: v3Palette.ink },
  info: { width: v3Size.target, height: v3Size.target, alignItems: 'center', justifyContent: 'center', marginTop: -v3Space.sm, marginRight: -v3Space.sm },
  picture: { alignItems: 'center' },
  steps: { gap: v3Space.sm },
  step: { flexDirection: 'row', alignItems: 'flex-start', gap: v3Space.md },
  number: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: v3Palette.surface, marginTop: 1 },
  numberText: { ...v3Fonts.bold(17), color: v3Palette.ink },
  stepText: { ...v3Type.body, flex: 1, color: v3Palette.ink },
  safety: { ...v3Type.caption, color: v3Palette.ink, textAlign: 'center' },
  finished: { minHeight: v3Size.buttonHeight, justifyContent: 'center' },
  finishedLabel: { ...v3Type.button, color: v3Palette.violet, textAlign: 'center' },
  running: { alignItems: 'center', gap: v3Space.md, marginTop: v3Space.sm },
  timer: { alignSelf: 'stretch', alignItems: 'center', gap: v3Space.md },
  track: { width: '72%', height: 6, borderRadius: 3, overflow: 'hidden', backgroundColor: v3Palette.track },
  bar: { flex: 1, transformOrigin: 'left', backgroundColor: v3Palette.violet },
  inside: { alignItems: 'center', justifyContent: 'center', minHeight: 104 },
  seconds: { ...v3Fonts.bold(72, -2), lineHeight: 78, fontVariant: ['tabular-nums'], color: v3Palette.ink },
  phase: { ...v3Type.heading, color: v3Palette.ink, textAlign: 'center' },
  dots: { flexDirection: 'row', gap: v3Space.md, marginTop: v3Space.sm },
  dot: { width: DOT, height: DOT, borderRadius: DOT / 2, alignItems: 'center', justifyContent: 'center' },
  dotDone: { backgroundColor: v3Palette.violet },
  dotNow: { backgroundColor: v3Palette.surface, borderWidth: 3, borderColor: v3Palette.violet },
  dotNext: { borderWidth: v3Size.line, borderStyle: 'dashed', borderColor: v3Palette.markRing },
  cue: { ...v3Type.body, color: v3Palette.inkMuted, textAlign: 'center', paddingHorizontal: v3Space.md },
  scrim: { flex: 1, justifyContent: 'center', padding: v3Space.xl, backgroundColor: 'rgba(17,17,20,0.42)' },
  sheet: { maxHeight: '70%', gap: v3Space.lg, padding: v3Space.xl, borderRadius: v3Radius.card, borderCurve: 'continuous', backgroundColor: v3Palette.surface },
  why: { ...v3Type.body, color: v3Palette.ink },
});
