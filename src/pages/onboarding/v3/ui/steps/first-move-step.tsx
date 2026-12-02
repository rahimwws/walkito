import InformationCircleIcon from '@hugeicons/core-free-icons/InformationCircleIcon';
import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, AppState, Image, Modal, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  LinearTransition,
  ReduceMotion,
  ZoomIn,
  cancelAnimation,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

import { track } from '@/shared/lib/analytics';
import { v3Fonts, v3MaxScale, v3Motion, v3Palette, v3Radius, v3Shadow, v3Size, v3Space, v3Type } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { FluentIcon } from '@/shared/ui/fluent-icon';
import { V3Button } from '@/shared/ui/v3/button';
import { V3NumberRoll } from '@/shared/ui/v3/number-roll';
import { V3Body, useV3ScreenTint } from '@/shared/ui/v3/screen';

import {
  HOLDS,
  TOTAL_MS,
  announcesAt,
  moveAnswer,
  moveAt,
  moveOutcome,
  resumeFrom,
  ringAt,
  type MoveState,
} from '../../model/hold-sequence';
import type { V3StepProps } from '../step-props';

const DRAWING = require('@assets/exercise-illustrations/fascia_stretch.webp') as number;

const RING = 176;
const RING_STROKE = 14;
const DOT = 44;
const TICK_MS = 100;
/** The ring flashes to a full disc, then the next screen follows by itself. */
const FLASH_MS = 200;
const ON_TO_NEXT_MS = 500;
/** Where the sole of the lifted foot is in the drawing, as shares of its width and height. */
const SOLE = { x: 0.568, y: 0.519 } as const;
const GLOW = 84;

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type Run = 'ready' | 'running' | 'finished';

const sameState = (a: MoveState, b: MoveState) =>
  a.phase === b.phase && a.n === b.n && a.secondsLeft === b.secondsLeft && a.holdsDone === b.holdsDone && a.done === b.done;

/**
 * The first move (spec C16): forty seconds of the real product, from the
 * drawing of the plantar stretch. Three holds of ten seconds with five of rest
 * between, a ring that empties over each hold, three dots that fill. No
 * video, no clip.
 *
 * It writes `firstMove: 'done'` once at least one hold has been finished and
 * `'skipped'` when none has; "Skip this" goes straight on, and the engine
 * steps over this screen altogether for somebody with a safety flag. On
 * leaving, `onboarding_first_move { outcome, holds }` is counted: never what
 * she felt.
 *
 * The clock is the phone's (`Date.now()`), so a slow frame never costs a
 * second; the ring is drawn on the UI thread from a linear timing. The app
 * going to the background pauses it, and coming back runs the phase it was in
 * again from its start.
 */
export function FirstMoveStep({ answers, next, busy }: V3StepProps) {
  const t = useT();
  const reduceMotion = useReducedMotion();
  const { width } = useWindowDimensions();
  const [run, setRun] = useState<Run>('ready');
  const [now, setNow] = useState<MoveState>(() => moveAt(0));
  const [why, setWhy] = useState(false);
  useV3ScreenTint('butter');

  const clock = useSharedValue(0);
  const glow = useSharedValue(0);
  const runRef = useRef<Run>('ready');
  const startedAt = useRef(0);
  const pausedAt = useRef(0);
  const holds = useRef(0);
  const announced = useRef('');
  const interval = useRef<ReturnType<typeof setInterval> | null>(null);
  const leave = useRef<ReturnType<typeof setTimeout> | null>(null);
  const leaving = useRef(false);
  const tickRef = useRef<() => void>(() => undefined);

  const picture = width - 2 * v3Space.gutter;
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

  const leaveWith = (outcome: ReturnType<typeof moveOutcome>, after = 0) => {
    if (leaving.current) return;
    leaving.current = true;
    stop();
    track('onboarding_first_move', { outcome, holds: holds.current });
    const go = () => next({ firstMove: moveAnswer(outcome) });
    if (after > 0) leave.current = setTimeout(go, after);
    else go();
  };

  tickRef.current = () => {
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
      stop();
      setRunning('finished');
      leaveWith('done', FLASH_MS + ON_TO_NEXT_MS);
      return;
    }
    const spoken = `${state.phase}${state.n}`;
    if (state.phase === 'hold' && announced.current !== spoken) {
      announced.current = spoken;
      AccessibilityInfo.announceForAccessibility(t('v3.move.hold', { n: state.n, total: HOLDS }));
    } else if (announcesAt(state.secondsLeft) && announced.current !== `${spoken}:${state.secondsLeft}`) {
      announced.current = `${spoken}:${state.secondsLeft}`;
      AccessibilityInfo.announceForAccessibility(t('v3.move.a11ySeconds', { count: state.secondsLeft }));
    }
  };

  const start = () => {
    holds.current = 0;
    announced.current = '';
    setNow(moveAt(0));
    setRunning('running');
    runFrom(0);
  };

  // The app away pauses the clock; back, the phase it was in starts again.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (next) => {
      if (runRef.current !== 'running') return;
      if (next === 'active') {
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

  // The glow breathes on the sole while a hold runs, and only then.
  const holding = run === 'running' && now.phase === 'hold';
  useEffect(() => {
    cancelAnimation(glow);
    if (holding && !reduceMotion) {
      glow.value = withRepeat(
        withSequence(withTiming(1, { duration: 900, reduceMotion: ReduceMotion.Never }), withTiming(0, { duration: 900, reduceMotion: ReduceMotion.Never })),
        -1,
      );
      return undefined;
    }
    glow.value = withTiming(holding ? 0.5 : 0, { duration: v3Motion.timing.fade, reduceMotion: ReduceMotion.Never });
    return () => cancelAnimation(glow);
  }, [holding, reduceMotion, glow]);

  useEffect(
    () => () => {
      stop();
      if (leave.current != null) clearTimeout(leave.current);
    },
    // Cleanup only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const arc = useAnimatedProps(() => ({ strokeDashoffset: 2 * Math.PI * ((RING - RING_STROKE) / 2) * (1 - ringAt(clock.value)) }));
  const glowStyle = useAnimatedStyle(() => ({ opacity: 0.35 + 0.45 * glow.value }));
  const circumference = 2 * Math.PI * ((RING - RING_STROKE) / 2);

  const picked = run !== 'ready';
  const dotIndex = Math.min(now.holdsDone, HOLDS - 1);
  const cue = now.phase === 'rest' ? t('v3.move.stepFeel') : t('v3.move.stepPull');

  return (
    <>
      <V3Body
        footer={
          run === 'ready' ? (
            <>
              <Text style={styles.safety} maxFontSizeMultiplier={v3MaxScale.body}>
                {t('v3.move.safety')}
              </Text>
              <V3Button label={t('v3.move.cta')} onPress={start} loading={busy} />
              <V3Button label={t('v3.move.skip')} variant="ghost" onPress={() => leaveWith('skipped')} />
            </>
          ) : (
            <V3Button
              label={t('v3.move.finish')}
              variant="secondary"
              onPress={() => leaveWith(moveOutcome(holds.current, true))}
              disabled={run === 'finished'}
            />
          )
        }>
        {!picked && (
          <Animated.View exiting={FadeOut.duration(v3Motion.timing.fade).reduceMotion(ReduceMotion.System)} style={styles.head}>
            <View style={styles.chip}>
              <FluentIcon name="timer" size={20} />
              <Text style={styles.chipText} maxFontSizeMultiplier={v3MaxScale.chrome}>
                {t('v3.move.eyebrow')}
              </Text>
            </View>
            <View style={styles.titleRow}>
              <Text accessibilityRole="header" style={styles.title} maxFontSizeMultiplier={v3MaxScale.title}>
                {t('v3.move.title')}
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
          accessible
          accessibilityRole="image"
          accessibilityLabel={t('v3.move.title')}
          style={[styles.picture, { height: (picture * 9) / 16 }]}>
          <Image source={DRAWING} style={styles.drawing} resizeMode="cover" />
          <Animated.View
            pointerEvents="none"
            style={[styles.glow, { left: picture * SOLE.x - GLOW / 2, top: ((picture * 9) / 16) * SOLE.y - GLOW / 2 }, glowStyle]}>
            <Svg width={GLOW} height={GLOW}>
              <Defs>
                <RadialGradient id="sole" cx="50%" cy="50%" r="50%">
                  <Stop offset="0" stopColor={v3Palette.violet} stopOpacity={0.55} />
                  <Stop offset="1" stopColor={v3Palette.violet} stopOpacity={0} />
                </RadialGradient>
              </Defs>
              <Circle cx={GLOW / 2} cy={GLOW / 2} r={GLOW / 2} fill="url(#sole)" />
            </Svg>
          </Animated.View>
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

        {picked && (
          <Animated.View
            entering={ZoomIn.duration(v3Motion.timing.stepEnter).reduceMotion(ReduceMotion.System)}
            style={styles.running}>
            <View
              accessible
              accessibilityRole="timer"
              accessibilityLabel={`${t('v3.move.hold', { n: Math.min(now.holdsDone + 1, HOLDS), total: HOLDS })}. ${t('v3.move.a11ySeconds', { count: now.secondsLeft })}`}
              style={styles.ring}>
              <View style={styles.disc} />
              <Svg width={RING} height={RING} style={styles.turned}>
                <Circle
                  cx={RING / 2}
                  cy={RING / 2}
                  r={(RING - RING_STROKE) / 2}
                  stroke={v3Palette.track}
                  strokeWidth={RING_STROKE}
                  fill="none"
                />
                <AnimatedCircle
                  cx={RING / 2}
                  cy={RING / 2}
                  r={(RING - RING_STROKE) / 2}
                  stroke={v3Palette.violet}
                  strokeWidth={RING_STROKE}
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  animatedProps={arc}
                  fill="none"
                />
              </Svg>
              <View style={styles.inside}>
                {run === 'finished' ? (
                  <Animated.View entering={ZoomIn.duration(FLASH_MS).reduceMotion(ReduceMotion.System)} style={styles.flash}>
                    <HugeiconsIcon icon={Tick02Icon} size={64} color={v3Palette.onViolet} strokeWidth={3} />
                  </Animated.View>
                ) : (
                  <>
                    <V3NumberRoll value={now.secondsLeft} duration={160} style={styles.seconds} maxFontSizeMultiplier={v3MaxScale.display} />
                    <Text style={styles.phase} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} maxFontSizeMultiplier={v3MaxScale.chrome}>
                      {now.phase === 'hold' ? t('v3.move.holding') : t('v3.move.rest')}
                    </Text>
                  </>
                )}
              </View>
            </View>

            <View style={styles.dots} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              {Array.from({ length: HOLDS }, (_, i) =>
                i < now.holdsDone ? (
                  <Animated.View key={`done${i}`} entering={ZoomIn.springify().damping(12).reduceMotion(ReduceMotion.System)} style={[styles.dot, styles.dotDone]}>
                    <HugeiconsIcon icon={Tick02Icon} size={22} color={v3Palette.onViolet} strokeWidth={3} />
                  </Animated.View>
                ) : (
                  <View key={i} style={[styles.dot, i === dotIndex && run === 'running' ? styles.dotNow : styles.dotNext]}>
                    {i === dotIndex && run === 'running' && <FluentIcon name="foot" size={22} />}
                  </View>
                ),
              )}
            </View>
            <Text style={styles.count} maxFontSizeMultiplier={v3MaxScale.title}>
              {t('v3.move.hold', { n: Math.min(now.holdsDone + 1, HOLDS), total: HOLDS })}
            </Text>
            <Animated.Text key={cue} entering={FadeIn.duration(v3Motion.timing.fade).reduceMotion(ReduceMotion.System)} style={styles.cue} maxFontSizeMultiplier={v3MaxScale.body}>
              {cue}
            </Animated.Text>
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
  head: { gap: v3Space.md },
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
  chipText: { ...v3Type.label, color: v3Palette.ink },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: v3Space.xs },
  title: { ...v3Type.title, flex: 1, color: v3Palette.ink },
  info: { width: v3Size.target, height: v3Size.target, alignItems: 'center', justifyContent: 'center', marginTop: -v3Space.sm, marginRight: -v3Space.sm },
  picture: {
    overflow: 'hidden',
    borderRadius: v3Radius.card,
    borderCurve: 'continuous',
    backgroundColor: v3Palette.surface,
    boxShadow: v3Shadow.card,
  },
  drawing: { width: '100%', height: '100%' },
  glow: { position: 'absolute', width: GLOW, height: GLOW },
  steps: { gap: v3Space.sm + 2, marginTop: v3Space.xs },
  step: { flexDirection: 'row', alignItems: 'flex-start', gap: v3Space.md },
  number: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: v3Palette.surface, marginTop: 1 },
  numberText: { ...v3Fonts.bold(17), color: v3Palette.ink },
  stepText: { ...v3Type.body, flex: 1, color: v3Palette.ink },
  safety: { ...v3Type.caption, color: v3Palette.inkMuted, textAlign: 'center' },
  running: { alignItems: 'center', gap: v3Space.md, marginTop: v3Space.sm },
  ring: { width: RING, height: RING, alignItems: 'center', justifyContent: 'center' },
  disc: { position: 'absolute', left: RING_STROKE / 2, right: RING_STROKE / 2, top: RING_STROKE / 2, bottom: RING_STROKE / 2, borderRadius: RING, backgroundColor: v3Palette.surface },
  turned: { position: 'absolute', transform: [{ rotate: '-90deg' }] },
  inside: { alignItems: 'center', justifyContent: 'center' },
  seconds: { ...v3Fonts.bold(72, -2), lineHeight: 78, color: v3Palette.ink },
  phase: { ...v3Type.label, color: v3Palette.inkMuted, maxWidth: RING - 2 * RING_STROKE - v3Space.lg },
  flash: { width: RING - RING_STROKE, height: RING - RING_STROKE, borderRadius: RING, alignItems: 'center', justifyContent: 'center', backgroundColor: v3Palette.violet },
  dots: { flexDirection: 'row', gap: v3Space.md, marginTop: v3Space.sm },
  dot: { width: DOT, height: DOT, borderRadius: DOT / 2, alignItems: 'center', justifyContent: 'center' },
  dotDone: { backgroundColor: v3Palette.violet },
  dotNow: { backgroundColor: v3Palette.surface, borderWidth: 3, borderColor: v3Palette.violet },
  dotNext: { borderWidth: v3Size.line, borderStyle: 'dashed', borderColor: v3Palette.markRing },
  count: { ...v3Type.title, color: v3Palette.ink, textAlign: 'center' },
  cue: { ...v3Type.body, color: v3Palette.inkMuted, textAlign: 'center', paddingHorizontal: v3Space.md },
  scrim: { flex: 1, justifyContent: 'center', padding: v3Space.xl, backgroundColor: 'rgba(17,17,20,0.42)' },
  sheet: { maxHeight: '70%', gap: v3Space.lg, padding: v3Space.xl, borderRadius: v3Radius.card, borderCurve: 'continuous', backgroundColor: v3Palette.surface },
  why: { ...v3Type.body, color: v3Palette.ink },
});
