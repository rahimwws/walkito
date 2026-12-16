import ArrowLeft01Icon from '@hugeicons/core-free-icons/ArrowLeft01Icon';
import BandageIcon from '@hugeicons/core-free-icons/BandageIcon';
import InformationCircleIcon from '@hugeicons/core-free-icons/InformationCircleIcon';
import MoreHorizontalIcon from '@hugeicons/core-free-icons/MoreHorizontalIcon';
import PlayIcon from '@hugeicons/core-free-icons/PlayIcon';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { ReduceMotion, useAnimatedProps, useAnimatedStyle, withTiming, type SharedValue } from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { DEFAULT_PAPER, EXERCISE_PAPER, colors, fonts, themes } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { coachFrame, MotionStage } from '@/shared/ui/motion-stage';
import { SIDE, SlabButton, Square } from '@/shared/ui/ref-kit';

import { coachStepIndex, sidePrompt } from '../../model/coach';
import { COUNT_IN_FROM } from '../../model/count-in';
import { playCountInCue } from '../../model/count-in-sound';
import { sideSwitchAt } from '../../model/tempo';
import type { useSessionRun } from '../../model/use-session-run';
import { NUMERAL_SCALE } from './kit';
import { useLeadIn } from './use-lead-in';

type Props = {
  run: ReturnType<typeof useSessionRun>;
  active: boolean;
  hideArt: boolean;
  reduced: boolean;
  width: number;
  available: number;
  floor: number;
  isNew: boolean;
  onInfo: () => void;
  onPain: () => void;
  onClose: () => void;
  onMenu: () => void;
};

const AnimatedPath = Animated.createAnimatedComponent(Path);

/** How far the drawing's edges melt into its paper. */
const FADE = 28;
/** Words on the paper, which is light in both schemes: the light scheme's text and violet. */
const INK = themes.light.colors.text;
const INK_ACCENT = themes.light.colors.accent;

function clock(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

/**
 * The move as Alan's player shows one: the drawing filling the screen with
 * its arrows and lens, a back square and the timer pill over it (tap it to
 * pause), 1-2-3 squares while she gets into position, and "It hurts" at the
 * bottom. A swipe left skips the move, right goes back one.
 */
export function Coach({ run, active, hideArt, reduced, width, floor, onInfo, onPain, onClose, onMenu }: Props) {
  const t = useT();
  const top = useSafeAreaInsets().top;
  const {
    current, reading, step, steps, side, sideNow, counting, remaining, repCount, elapsed, phase,
    finished, playing, running, canPlay, breakSegment, progress, sound,
  } = run;
  const exercise = current?.exercise;
  const recovery = exercise?.id === 'foot_roll' || exercise?.id === 'sole_massage';
  const lead = useLeadIn(finished ? null : run.countFrom, sound.tempo, () => run.setCountFrom(null), canPlay);
  const artwork = useAnimatedStyle(() => ({
    opacity: hideArt ? withTiming(0, { duration: 200, reduceMotion: ReduceMotion.System }) : 1,
  }));
  const work = reading?.segment.kind === 'work' ? reading.segment : null;
  const nextSegment = reading == null ? undefined : current?.timeline?.[reading.index + 1];
  const prompt = sidePrompt(sideNow, elapsed - sideSwitchAt(current?.seconds ?? 0, current?.cadence?.tempo), side?.secondsLeft, reading, nextSegment, COUNT_IN_FROM);
  const switching = prompt === 'switchLeft' || prompt === 'switchRight';
  const rest = breakSegment?.kind === 'rest';
  const sideLine = run.sideText ?? (!rest && exercise?.id === 'foot_roll' ? t('player.coach.eachFoot') : null);
  const phaseLabel = !playing && !finished
    ? t('restCare.paused')
    : counting ? t('player.countIn.getReady')
      : switching && !phase ? t('player.coach.switch') : recovery ? null : run.pill?.label;
  const lastTick = useRef<string | null>(null);
  useEffect(() => {
    if (!running || !canPlay() || reading == null || breakSegment == null || reading.secondsLeft < 1 || reading.secondsLeft > COUNT_IN_FROM) return;
    const key = `${step}:${reading.index}:${reading.secondsLeft}`;
    if (lastTick.current === key) return;
    lastTick.current = key;
    if (sound.tempo) playCountInCue('tick');
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Rigid);
  }, [running, canPlay, reading, breakSegment, step, sound.tempo]);

  const pose = counting ? 0 : coachStepIndex(
    steps.length,
    null,
    breakSegment != null ? 'break' : reading?.rep?.phase === 'relax' ? 'relax' : phase?.phase ?? null,
  );
  const frame = coachFrame({
    exerciseId: exercise?.id ?? '',
    pose,
    counting,
    artworkSide: run.artworkSide,
    segment: reading?.segment ?? (switching && sideNow && !phase ? { kind: 'switch', to: sideNow } : null),
    rep: reading?.rep ?? phase,
    moveSeconds: current?.seconds ?? 0,
    cadence: current?.cadence,
    set: phase?.set,
  });
  const number = counting ? String(lead.value) : repCount != null ? String(repCount.rep) : clock(remaining);
  const spoken = !counting && repCount != null ? t('player.line.plain', repCount) : t('session.secondsLeftA11y', { count: counting ? lead.value : remaining });
  const label = finished ? t('player.cta.done') : playing ? t('player.cta.pause') : t('player.cta.resume');
  const toggle = () => {
    if (finished) {
      if (!run.closedDone.current) run.setCelebrating(true);
    } else if (playing) run.pauseByHand();
    else if (breakSegment != null) run.setPlaying(true);
    else run.resumeByHand();
  };
  const showPill = !counting && breakSegment == null && !finished;
  const paper = EXERCISE_PAPER[exercise?.id ?? ''] ?? DEFAULT_PAPER;
  const stepCue = steps[frame.index]?.cueKey;
  const cue = rest || counting || stepCue == null ? null : t(stepCue);
  const passed = counting ? COUNT_IN_FROM - lead.value + 1 : 0;
  const skip = () => {
    if (finished) return;
    void Haptics.selectionAsync();
    if (breakSegment != null) run.skipSegment();
    else run.skipMove();
  };
  const back = () => {
    if (step > 0) {
      void Haptics.selectionAsync();
      run.stepBack();
    }
  };
  const swipe = Gesture.Pan()
    .activeOffsetX([-24, 24])
    .failOffsetY([-24, 24])
    .runOnJS(true)
    .onEnd((e) => {
      if (e.translationX < -60) skip();
      else if (e.translationX > 60) back();
    });

  return (
    <GestureDetector gesture={swipe}>
      <View style={[s.screen, { backgroundColor: paper }]}>
        <View style={[s.stage, { top: top + 60, bottom: floor + 64 }]}>
          {exercise != null && !finished && (
            <Animated.View style={run.askingClose ? s.hidden : artwork}>
              <MotionStage
                exerciseId={exercise.id}
                steps={steps}
                index={frame.index}
                width={width}
                side={frame.side}
                phase={frame.phase}
                setup={counting || run.resting}
                active={running && active}
                reducedMotion={reduced}
                tempo={work?.tempo != null || current?.cadence != null}
                clock={frame.window && { progress, window: frame.window }}
                fallback={rest ? (
                  <View style={[s.rest, { minHeight: Math.round(width * 0.75) }]}>
                    <Text style={s.restTitle}>{t('player.break.rest')}</Text>
                  </View>
                ) : undefined}
              />
              <Fade edge="top" paper={paper} />
              <Fade edge="bottom" paper={paper} />
            </Animated.View>
          )}
          {(cue != null || sideLine != null) && !finished && (
            <View style={s.line} accessibilityLiveRegion="polite">
              {sideLine != null && (
                <Text style={[s.side, switching && s.switching]} maxFontSizeMultiplier={1.4}>
                  {sideLine}
                </Text>
              )}
              {cue != null && (
                <Text style={s.cue} maxFontSizeMultiplier={1.4}>
                  {cue}
                </Text>
              )}
            </View>
          )}
        </View>

        <View style={[s.top, { top: top + 20 }]}>
          <Square label={t('player.close.a11y')} onPress={onClose}>
            <HugeiconsIcon icon={ArrowLeft01Icon} size={20} color={colors.text2} strokeWidth={2} />
          </Square>
          <View style={s.topRight}>
            <Square label={t('player.more.a11y')} onPress={onMenu}>
              <HugeiconsIcon icon={MoreHorizontalIcon} size={20} color={colors.text2} strokeWidth={2} />
            </Square>
            {!counting && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${spoken}. ${label}`}
                onPress={toggle}
                style={({ pressed }) => [s.timerPill, pressed && s.pressed]}>
                <Text style={s.timerText} maxFontSizeMultiplier={NUMERAL_SCALE}>
                  {number}
                  {repCount != null && '/' + repCount.reps}
                </Text>
                {finished ? null : playing ? <Dial progress={progress} /> : <HugeiconsIcon icon={PlayIcon} size={18} color="#FFFFFF" strokeWidth={2.4} />}
              </Pressable>
            )}
          </View>
        </View>

        {phaseLabel != null && !counting && sideLine == null && (
          <View style={[s.signal, { top: top + 74 }]} pointerEvents="none">
            <Text accessibilityLiveRegion="assertive" style={[s.signalText, switching && s.switching]} maxFontSizeMultiplier={1.4}>
              {phaseLabel}
            </Text>
          </View>
        )}

        {counting && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${spoken}. ${t('player.countIn.tapToStart')}`}
            onPress={lead.finish}
            style={[s.countIn, { bottom: floor + 40 }]}>
            <View style={s.chips}>
              {Array.from({ length: COUNT_IN_FROM }, (_, i) => (
                <View key={i} style={[s.chip, i >= passed && s.chipLater]}>
                  <Text style={s.chipText}>{i + 1}</Text>
                </View>
              ))}
            </View>
            <Text style={s.ready} maxFontSizeMultiplier={1.4}>{t('player.countIn.getReady')}</Text>
          </Pressable>
        )}

        <View style={[s.footer, { paddingBottom: floor }]}>
          {run.swapNote != null && !finished && (
            <Text accessibilityLiveRegion="polite" style={s.toast}>{run.swapNote}</Text>
          )}
          {finished ? (
            <SlabButton label={label} onPress={toggle} />
          ) : breakSegment != null ? (
            <Pill label={t(breakSegment.kind === 'rest' ? 'player.break.skipRest' : 'player.break.ready')} onPress={run.skipSegment} />
          ) : showPill ? (
            <View style={s.bottomRow}>
              {exercise != null && (
                <Square label={t('player.sheet.stepsTitle')} onPress={onInfo}>
                  <HugeiconsIcon icon={InformationCircleIcon} size={20} color={colors.text2} strokeWidth={2} />
                </Square>
              )}
              {exercise != null && <Pill label={t('widgets.painButton')} icon={BandageIcon} onPress={onPain} />}
              <View style={s.squareSpace} />
            </View>
          ) : null}
        </View>
      </View>
    </GestureDetector>
  );
}

/** The timer pill's little dial: how much of the move has run. */
function Dial({ progress }: { progress: SharedValue<number> }) {
  const sweep = useAnimatedProps(() => {
    const p = Math.max(0, Math.min(0.999, progress.value));
    const a = p * 2 * Math.PI;
    const x = 9 + 9 * Math.sin(a);
    const y = 9 - 9 * Math.cos(a);
    return { d: `M9 9 L9 0 A9 9 0 ${p > 0.5 ? 1 : 0} 1 ${x} ${y} Z` };
  });
  return (
    <Svg width={18} height={18} viewBox="0 0 18 18">
      <Circle cx={9} cy={9} r={9} fill="rgba(255,255,255,0.35)" />
      <AnimatedPath animatedProps={sweep} fill="#FFFFFF" />
    </Svg>
  );
}

/** The drawing's edge melting into its own paper, so the picture reads as the whole screen. */
function Fade({ edge, paper }: { edge: 'top' | 'bottom'; paper: string }) {
  const id = `fade-${edge}`;
  return (
    <Svg style={[s.fade, edge === 'top' ? s.fadeTop : s.fadeBottom]} pointerEvents="none">
      <Defs>
        <LinearGradient id={id} x1="0" y1={edge === 'top' ? '0' : '1'} x2="0" y2={edge === 'top' ? '1' : '0'}>
          <Stop offset={0} stopColor={paper} stopOpacity={1} />
          <Stop offset={1} stopColor={paper} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Rect x={0} y={0} width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}

function Pill({ label, icon, onPress }: { label: string; icon?: IconSvgElement; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}
      style={({ pressed }) => [s.pill, pressed && s.pressed]}>
      {icon != null && <HugeiconsIcon icon={icon} size={20} color={colors.text} strokeWidth={2} />}
      <Text style={s.pillText} maxFontSizeMultiplier={1.4}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1 },
  stage: { position: 'absolute', left: 0, right: 0, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  fade: { position: 'absolute', left: 0, right: 0, height: FADE },
  line: { marginTop: 18, paddingHorizontal: SIDE, alignItems: 'center', gap: 6 },
  side: { ...fonts.semibold(17), color: INK_ACCENT, textAlign: 'center', paddingHorizontal: 12, paddingVertical: 3, borderRadius: 12, overflow: 'hidden' },
  cue: { ...fonts.medium(19), lineHeight: 25, color: INK, textAlign: 'center' },
  fadeTop: { top: 0 },
  fadeBottom: { bottom: 0 },
  hidden: { opacity: 0 },
  rest: { paddingHorizontal: 24, alignItems: 'center', justifyContent: 'center' },
  restTitle: { ...fonts.semibold(26), color: colors.text },
  top: { position: 'absolute', left: SIDE, right: SIDE, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  topRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  timerPill: {
    height: 40,
    minWidth: 92,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderCurve: 'continuous',
    backgroundColor: 'rgba(60,60,67,0.45)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  timerText: { ...fonts.semibold(18), color: '#FFFFFF', fontVariant: ['tabular-nums'] },
  signal: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  signalText: { ...fonts.semibold(17), color: colors.text, backgroundColor: colors.surface, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 14, overflow: 'hidden' },
  switching: { backgroundColor: colors.accent, color: colors.onAccent },
  countIn: { position: 'absolute', left: 0, right: 0, alignItems: 'center', gap: 16 },
  chips: { flexDirection: 'row', gap: 10 },
  chip: { width: 46, height: 46, borderRadius: 14, borderCurve: 'continuous', backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 10px rgba(0,0,0,0.12)' },
  chipLater: { backgroundColor: 'rgba(120,120,128,0.35)', boxShadow: 'none' },
  chipText: { ...fonts.semibold(20), color: colors.text },
  ready: { ...fonts.semibold(22), color: colors.text },
  footer: { position: 'absolute', left: SIDE, right: SIDE, bottom: 0, gap: 8 },  toast: { ...fonts.medium(17), textAlign: 'center', color: colors.onInk, backgroundColor: colors.ink, padding: 10, borderRadius: 16, borderCurve: 'continuous', overflow: 'hidden' },
  bottomRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  squareSpace: { width: 40 },
  pill: {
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
  pillText: { ...fonts.semibold(17), color: colors.text },
  pressed: { opacity: 0.6 },
});
