import Clock01Icon from '@hugeicons/core-free-icons/Clock01Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AppState,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import {
  Easing,
  ReduceMotion,
  cancelAnimation,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { planSettings } from '@/entities/program';
import { colors, derive, fonts, radius, stepsFor } from '@/shared/config';
import type { ExerciseSide } from '@/shared/lib/exercise-side';
import { useT } from '@/shared/lib/i18n';
import { Action } from '@/shared/ui/dawn';
import { guideFor } from '@/shared/ui/exercise-guide';
import { StepImage, StepPhotosModal, StepStage, useStepCycle } from '@/shared/ui/step-photos';

import { TEST_PICTURES } from '../../config/test-pictures';
import { playCountInCue } from '../../model/count-in-sound';
import { mirroredFor } from '../../model/mirror';
import {
  CALF_PACE_MS,
  balanceEyesOpen,
  clampEntry,
  clockLabel,
  fullMeasure,
  measuredAt,
  remainingFraction,
  repPhaseAt,
  secondsLeftAt,
  type Station,
} from '../../model/test-day';
import { CountIn } from '../player/count-in';
import { GUTTER, NUMERAL_SCALE, TITLE_SCALE, TextAction, dawnType, peach } from '../player/dawn-parts';
import { StepList } from '../player/sheets';
import { CountdownRing } from './countdown-ring';
import { Stepper } from './stepper';
import { BALANCE_EYES_OPEN_STEPS, TEST_META } from './test-meta';

/**
 * Where a test is.
 *
 * - `ready` — the demonstration and the three lines, and Start.
 * - `counting` — three, two, one over the measuring screen, clock not running.
 * - `measuring` — the countdown, and Stop.
 * - `paused` — the app went to the background mid-test. The clock stopped
 *   with it; a hold timed across a trip to another app is not a hold.
 * - `confirm` — the figure, the chance to correct it, and on.
 */
type Stage = 'ready' | 'counting' | 'measuring' | 'paused' | 'confirm';

/** How often the figures are re-read off the wall clock. The ring does not
 * depend on this — it runs on the UI thread — so ten a second is only how
 * soon a new raise or second is noticed. */
const POLL_MS = 100;

export type TestRunnerProps = {
  station: Station;
  /** "Left leg - the sore one", for the tests stood on one leg. */
  legLabel: string | null;
  side: ExerciseSide;
  /** How long the test may run, from `testWindowMs`. */
  windowMs: number;
  /** Straight into the count on arrival — the second calf leg, whose Start
   * was the button on the first leg's confirmation. */
  autoStart: boolean;
  /** False once the flow is leaving: nothing may keep counting, ticking or
   * playing behind a screen on its way out. */
  active: boolean;
  /** The other leg's name, on the first calf set — its confirmation doubles
   * as the introduction to the second. */
  nextLeg: string | null;
  /** The last measurement of the day: its button leads to the results. */
  last: boolean;
  /** The first time a clock actually starts. From then on closing asks first. */
  onBegan: () => void;
  onConfirm: (value: number) => void;
};

/**
 * One test, from instructions to a confirmed figure.
 *
 * The clock is the wall clock, as in the session player: the elapsed time is
 * `now - runFrom`, re-read ten times a second, so a late frame can never
 * stretch a hold and a stalled interval can never shorten one. A pause banks
 * what had been done and a resume starts a fresh count-in from it.
 *
 * A countdown, never a stopwatch — see `testWindowMs`. Running out is the goal
 * reached, and says so with the same cue a count-in ends on: somebody balancing
 * with their eyes closed has to hear that it is over.
 */
export function TestRunner({
  station,
  legLabel,
  side,
  windowMs,
  autoStart,
  active,
  nextLeg,
  last,
  onBegan,
  onConfirm,
}: TestRunnerProps) {
  const insets = useSafeAreaInsets();
  const { width, height, fontScale } = useWindowDimensions();
  const t = useT();

  const { kind } = station;
  const meta = TEST_META[kind];
  const steps = kind === 'balance' && balanceEyesOpen(planSettings()) ? BALANCE_EYES_OPEN_STEPS : meta.steps;
  const max = fullMeasure(kind, windowMs);
  const cycleCount = stepsFor(meta.clip)?.length ?? 0;

  const [stage, setStage] = useState<Stage>(autoStart ? 'counting' : 'ready');
  const [countFrom, setCountFrom] = useState<number | null>(() => (autoStart ? Date.now() : null));
  /** The wall-clock instant this test's elapsed time counts from. */
  const [runFrom, setRunFrom] = useState<number | null>(null);
  /** Elapsed, for what is on screen. */
  const [elapsed, setElapsed] = useState(0);
  /** The figure on the confirmation, as corrected. */
  const [value, setValue] = useState(0);
  /** The step photographs at full size, opened from the corner picture. */
  const [viewing, setViewing] = useState(false);

  const guide = guideFor(meta.clip);
  const cycle = useStepCycle(cycleCount, { running: !guide && stage === 'ready', resetKey: meta.clip });

  /** What the ring shows is left, 1 → 0. */
  const ring = useSharedValue(1);

  // Behind refs as well as state: the background listener and the pause read
  // them from callbacks registered once, and must see the latest.
  const stageRef = useRef(stage);
  stageRef.current = stage;
  const runFromRef = useRef(runFrom);
  runFromRef.current = runFrom;
  /** Elapsed time banked across a pause. */
  const held = useRef(0);
  /** The last raise the metronome has ticked for. */
  const lastRep = useRef(0);
  /** The whole second last put on screen. */
  const shownSecond = useRef(0);
  const onBeganRef = useRef(onBegan);
  onBeganRef.current = onBegan;

  /** The figure is in: to the confirmation, with the clock stopped. */
  const settle = useCallback(
    (measured: number, ranOut: boolean) => {
      held.current = 0;
      setRunFrom(null);
      setValue(clampEntry(measured, max));
      setStage('confirm');
      if (ranOut) {
        playCountInCue('go');
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      }
    },
    [max],
  );

  /** Go: the clock starts from whatever was banked before a pause. */
  const begin = useCallback(() => {
    const banked = held.current;
    lastRep.current = Math.floor(banked / CALF_PACE_MS);
    shownSecond.current = Math.floor(banked / 1000);
    setCountFrom(null);
    setElapsed(banked);
    setRunFrom(Date.now() - banked);
    setStage('measuring');
    onBeganRef.current();
  }, []);

  /**
   * Stops everything in flight without losing it: a count is dropped (the
   * test is not started), a running clock is banked and paused.
   */
  const halt = useCallback(() => {
    if (stageRef.current === 'counting') {
      setCountFrom(null);
      setStage(held.current > 0 ? 'paused' : 'ready');
      return;
    }
    const from = runFromRef.current;
    if (stageRef.current !== 'measuring' || from == null) return;
    const banked = Date.now() - from;
    if (banked >= windowMs) {
      settle(max, false);
      return;
    }
    held.current = banked;
    setElapsed(banked);
    setRunFrom(null);
    setStage('paused');
  }, [windowMs, max, settle]);

  // Paused by the background. `inactive` too: an incoming call or the Control
  // Center is the phone in somebody else's hands, not a hold being timed.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (next) => {
      if (next !== 'active') halt();
    });
    return () => subscription.remove();
  }, [halt]);

  useEffect(() => {
    if (!active) halt();
  }, [active, halt]);

  /** The clock itself. */
  useEffect(() => {
    if (stage !== 'measuring' || runFrom == null) return undefined;
    const read = () => {
      const now = Date.now() - runFrom;
      if (now >= windowMs) {
        settle(max, true);
        return;
      }
      // Everything on screen — the seconds, the raises, up or down — turns
      // over on a whole second, so the screen re-renders once a second rather
      // than on every read. The ring does not wait for this; it is on the UI
      // thread.
      const second = Math.floor(now / 1000);
      if (second !== shownSecond.current) {
        shownSecond.current = second;
        setElapsed(now);
      }
      if (kind === 'calf') {
        // The metronome: a tick at the top of every raise.
        const reps = Math.floor(now / CALF_PACE_MS);
        if (reps > lastRep.current) {
          lastRep.current = reps;
          playCountInCue('tick');
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Rigid);
        }
      }
    };
    read();
    const id = setInterval(read, POLL_MS);
    return () => clearInterval(id);
  }, [stage, runFrom, windowMs, kind, max, settle]);

  /** The ring: one linear run to empty while measuring, still otherwise. Never
   * reduced for Reduce Motion — it is a clock, not a flourish, and a reduced
   * timing would jump it straight to empty. */
  useEffect(() => {
    cancelAnimation(ring);
    if (stage === 'measuring' && runFrom != null) {
      const left = Math.max(0, windowMs - (Date.now() - runFrom));
      ring.value = withSequence(
        withTiming(left / windowMs, { duration: 0, reduceMotion: ReduceMotion.Never }),
        withTiming(0, { duration: left, easing: Easing.linear, reduceMotion: ReduceMotion.Never }),
      );
      return;
    }
    ring.value = remainingFraction(stage === 'confirm' ? 0 : held.current, windowMs);
  }, [stage, runFrom, windowMs, ring]);

  const start = () => {
    setCountFrom(Date.now());
    setStage('counting');
  };

  const stop = () => {
    const from = runFromRef.current;
    if (from == null) return;
    settle(measuredAt(kind, Date.now() - from, windowMs), false);
  };

  const restart = () => {
    held.current = 0;
    setElapsed(0);
    setStage('ready');
  };

  const photoSteps = stepsFor(meta.clip);
  const photos = photoSteps != null && photoSteps.length > 0;
  const stageWidth = Math.round(Math.min(width - GUTTER * 2, 360));
  const stageHeight = Math.round(Math.min(stageWidth * 0.66, height * 0.3));
  const name = t(meta.name);

  if (stage === 'ready' || stage === 'confirm') {
    return (
      <View style={styles.root}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {stage === 'ready' ? (
            <>
              <View style={styles.peach}>
                <Heading title={name} leg={legLabel} />
                <View style={styles.art}>
                  {photos ? (
                    <StepStage
                      key={meta.clip}
                      guide={guide}
                      exerciseId={meta.clip}
                      index={cycle.index}
                      onSelect={cycle.select}
                      width={stageWidth}
                      height={stageHeight}
                      side={side}
                      annotated
                      caption={false}
                    />
                  ) : (
                    <Image
                      source={TEST_PICTURES[kind].full}
                      style={[{ width: stageWidth, height: stageHeight }, mirroredFor(side, TEST_PICTURES[kind].side) && styles.mirrored]}
                      resizeMode="contain"
                      accessibilityIgnoresInvertColors
                    />
                  )}
                </View>
              </View>
              <View style={styles.steps}>
                <StepList steps={steps.map((key) => t(key))} />
              </View>
            </>
          ) : (
            <View style={styles.confirmBody}>
              <Heading title={name} leg={legLabel} />
              <View style={styles.confirm}>
                <Text maxFontSizeMultiplier={TITLE_SCALE} style={styles.question} accessibilityLiveRegion="polite">
                  {kind === 'calf'
                    ? t('testday.confirm.raises', { count: value })
                    : t('testday.confirm.seconds', { count: value })}
                </Text>
                <View style={styles.stepper}>
                  <Stepper value={value} max={max} onChange={setValue} />
                </View>
                {/* A hold is stopped from wherever the phone is, so its figure
                    runs long, not short, and the hint says which way to correct. */}
                <Text style={styles.hint}>{kind === 'calf' ? t('testday.confirm.hint') : t('testday.confirm.holdHint')}</Text>
              </View>

              {nextLeg != null && (
                <View style={styles.next}>
                  <Text style={styles.nextTitle}>{t('testday.calf.otherTitle')}</Text>
                  <Text style={styles.nextLeg}>{nextLeg}</Text>
                  <Text style={styles.hint}>{t('testday.calf.otherBody')}</Text>
                </View>
              )}
            </View>
          )}
        </ScrollView>

        <View style={[styles.dock, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          {stage === 'ready' ? (
            <Action label={t('testday.start')} play onPress={start} />
          ) : (
            <>
              <Action
                label={nextLeg != null ? t('testday.start') : last ? t('testday.confirm.finish') : t('testday.confirm.next')}
                onPress={() => onConfirm(value)}
              />
              <TextAction label={t('testday.confirm.again')} quiet onPress={restart} />
            </>
          )}
        </View>
      </View>
    );
  }

  // Counting, measuring and paused share one screen: the count runs over the
  // measuring screen, so "go" lifts it away to reveal the clock already there.
  const large = fontScale > 1.6;
  const ringSize = Math.min(width - 96, height * (large ? 0.28 : 0.36), 280);
  const secondsLeft = secondsLeftAt(elapsed, windowMs);
  const reps = measuredAt('calf', elapsed, windowMs);
  /** The unit and, for the raises, up or down: inside the ring, or under it
   * once the words would no longer fit in it. */
  const ringWords = (
    <>
      <Text style={styles.unit}>
        {kind === 'calf' ? t('testday.results.unitRaises', { count: reps }) : t('testday.secondsLeft', { count: secondsLeft })}
      </Text>
      {kind === 'calf' && (
        <Text style={styles.phase}>
          {stage === 'measuring' ? (repPhaseAt(elapsed) === 'up' ? t('testday.calf.up') : t('testday.calf.down')) : ' '}
        </Text>
      )}
    </>
  );

  return (
    <View style={styles.root}>
      {photos && <StepPhotosModal guided exerciseId={meta.clip} side={side} visible={viewing} onClose={() => setViewing(false)} />}
      <ScrollView style={styles.flex} contentContainerStyle={styles.measure} showsVerticalScrollIndicator={false} bounces={false}>
        <View style={styles.peachMeasure}>
        <View style={styles.measureHead}>
          <View style={styles.flex}>
            <Heading title={name} leg={legLabel} />
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('widgets.expandDemo')}
            disabled={!photos}
            onPress={() => setViewing(true)}
            style={styles.thumb}>
            <View style={styles.video} pointerEvents="none">
              {photos ? (
                <StepImage step={photoSteps![0]} width={THUMB_W} height={THUMB_H} side={side} />
              ) : (
                <Image source={TEST_PICTURES[kind].thumb} style={styles.video} resizeMode="cover" accessibilityIgnoresInvertColors />
              )}
            </View>
          </Pressable>
        </View>

        {/* Not one accessible element: the figure, its unit and the clock are
            read as the lines they are, not glued into an English sentence. */}
        <View style={styles.ringArea} accessibilityRole="timer">
          <CountdownRing size={ringSize} stroke={10} left={ring} tone={{ fill: colors.accent, track: ringTrack }}>
            <Text maxFontSizeMultiplier={NUMERAL_SCALE} style={styles.big} numberOfLines={1} adjustsFontSizeToFit>
              {kind === 'calf' ? reps : secondsLeft}
            </Text>
            {!large && ringWords}
          </CountdownRing>
          {large && ringWords}
          {/* The other half of the clock: the time the raises run against, or
              what a hold has reached, the figure its confirmation asks about. */}
          {kind === 'calf' ? (
            <View style={styles.clockChip} accessible accessibilityLabel={t('testday.timeLeft', { time: clockLabel(secondsLeft) })}>
              <HugeiconsIcon icon={Clock01Icon} size={20} color={colors.text2} strokeWidth={2} />
              <Text style={styles.clock}>{clockLabel(secondsLeft)}</Text>
            </View>
          ) : (
            <Text style={styles.clock}>{t('testday.held', { n: measuredAt(kind, elapsed, windowMs) })}</Text>
          )}
        </View>
        </View>

        {stage === 'paused' ? (
          <View style={styles.paused} accessibilityLiveRegion="polite">
            <Text style={styles.pausedTitle}>{t('testday.paused.title')}</Text>
            <Text style={styles.hint}>{t('testday.paused.body')}</Text>
          </View>
        ) : (
          <Text style={styles.stopHint}>{t(meta.stopHint)}</Text>
        )}
      </ScrollView>

      <View style={[styles.dock, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        {stage === 'paused' ? (
          <>
            <Action label={t('testday.paused.resume')} play onPress={start} />
            <TextAction label={t('testday.paused.restart')} quiet onPress={restart} />
          </>
        ) : (
          <Action label={t('testday.stop')} onPress={stop} disabled={stage !== 'measuring'} />
        )}
      </View>

      <CountIn
        from={active ? countFrom : null}
        eyebrow={t('player.countIn.getReady')}
        // The leg for the calf test, where which one is the whole question;
        // the test itself for the holds.
        title={kind === 'calf' && legLabel != null ? legLabel : name}
        onDone={begin}
      />
    </View>
  );
}

function Heading({ title, leg }: { title: string; leg: string | null }) {
  return (
    <View>
      <Text maxFontSizeMultiplier={TITLE_SCALE} style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      {leg != null && (
        <Text maxFontSizeMultiplier={TITLE_SCALE} style={styles.leg}>
          {leg}
        </Text>
      )}
    </View>
  );
}

const THUMB_W = 104;
const THUMB_H = 78;

const ringTrack = derive(peach, (_hex, scheme) => (scheme === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.7)'));

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  content: { paddingBottom: 24 },
  peach: {
    backgroundColor: peach,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    borderCurve: 'continuous',
    paddingHorizontal: GUTTER,
    paddingTop: 12,
    paddingBottom: 24,
    gap: 16,
  },
  art: { alignItems: 'center' },
  title: { ...dawnType.title, color: colors.text, marginTop: 2 },
  leg: { ...fonts.semibold(19), color: colors.accent, marginTop: 2 },
  mirrored: { transform: [{ scaleX: -1 }] },
  steps: { paddingHorizontal: GUTTER, paddingTop: 28 },
  confirmBody: { paddingHorizontal: GUTTER, paddingTop: 12 },
  question: { ...dawnType.header, color: colors.text },
  confirm: { marginTop: 32 },
  stepper: { marginTop: 20, alignItems: 'flex-start' },
  hint: { ...dawnType.meta, color: colors.text2, marginTop: 16 },
  next: { marginTop: 28, gap: 4, paddingTop: 20, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.separator },
  nextTitle: { ...dawnType.bodyStrong, color: colors.text },
  nextLeg: { ...dawnType.body, color: colors.text },
  measure: { flexGrow: 1, paddingBottom: 12 },
  peachMeasure: {
    backgroundColor: peach,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    borderCurve: 'continuous',
    paddingHorizontal: GUTTER,
    paddingTop: 12,
    paddingBottom: 28,
  },
  measureHead: { flexDirection: 'row', alignItems: 'flex-start', gap: 16 },
  thumb: { width: THUMB_W, height: THUMB_H, borderRadius: radius.photo, borderCurve: 'continuous', overflow: 'hidden' },
  video: { flex: 1 },
  ringArea: { alignItems: 'center', justifyContent: 'center', gap: 16, marginTop: 20 },
  /** Read from a couple of metres off, with the phone on the floor or a wall. */
  big: {
    ...fonts.bold(96, -3),
    lineHeight: 104,
    color: colors.accent,
    fontVariant: ['tabular-nums'],
    textAlign: 'center',
    alignSelf: 'stretch',
    paddingHorizontal: 24,
  },
  unit: { ...fonts.medium(17), color: colors.text2, marginTop: -6 },
  phase: { ...fonts.semibold(19), color: colors.accent, marginTop: 6 },
  clockChip: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  clock: { ...fonts.semibold(19), color: colors.text2, fontVariant: ['tabular-nums'] },
  stopHint: { ...dawnType.meta, color: colors.text2, paddingHorizontal: GUTTER, paddingTop: 20, paddingBottom: 12, textAlign: 'center' },
  paused: { gap: 0, paddingHorizontal: GUTTER, paddingTop: 20, paddingBottom: 12, alignItems: 'center' },
  pausedTitle: { ...dawnType.bodyStrong, color: colors.text },
  dock: { paddingHorizontal: GUTTER, paddingTop: 8, gap: 4, backgroundColor: colors.bg },
});
