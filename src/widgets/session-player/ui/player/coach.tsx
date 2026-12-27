import ArrowLeft01Icon from '@hugeicons/core-free-icons/ArrowLeft01Icon';
import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import BandageIcon from '@hugeicons/core-free-icons/BandageIcon';
import Cancel01Icon from '@hugeicons/core-free-icons/Cancel01Icon';
import InformationCircleIcon from '@hugeicons/core-free-icons/InformationCircleIcon';
import ListViewIcon from '@hugeicons/core-free-icons/ListViewIcon';
import MoreHorizontalIcon from '@hugeicons/core-free-icons/MoreHorizontalIcon';
import PauseIcon from '@hugeicons/core-free-icons/PauseIcon';
import PlayIcon from '@hugeicons/core-free-icons/PlayIcon';
import RefreshIcon from '@hugeicons/core-free-icons/RefreshIcon';
import VolumeHighIcon from '@hugeicons/core-free-icons/VolumeHighIcon';
import VolumeOffIcon from '@hugeicons/core-free-icons/VolumeOffIcon';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react-native';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { ReduceMotion, runOnJS, useAnimatedStyle, useDerivedValue, useSharedValue, withTiming } from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { isPilot, PilotArt } from '@/features/technique';
import { WorkoutOverview } from '@/features/workout-overview';
import { DEFAULT_PAPER, EXERCISE_PAPER, fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { setSoundPrefs } from '@/shared/lib/sound';
import { ExerciseGuide, guideFor, guideFrame, stepAt } from '@/shared/ui/exercise-guide';
import { coachFrame, MotionStage } from '@/shared/ui/motion-stage';
import { CircleButton } from '@/shared/ui/workout';

import { coachStepIndex, sidePrompt } from '../../model/coach';
import { COUNT_IN_FROM } from '../../model/count-in';
import { playCountInCue } from '../../model/count-in-sound';
import { sideSwitchAt } from '../../model/tempo';
import type { useSessionRun } from '../../model/use-session-run';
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

function clock(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
}

export function Coach({ run, active, hideArt, reduced, width, available, floor, onInfo, onPain, onClose, onMenu }: Props) {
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
  const toeTempo = exercise?.id === 'toe_spread' && reading?.segment.kind === 'work' ? reading.segment.tempo : null;
  const phaseLabel = !playing && !finished
    ? t('restCare.paused')
    : counting ? t('player.countIn.getReady')
      : toeTempo && phase?.phase === 'down' ? t('player.phase.relax')
      : toeTempo && phase?.phase === 'up' ? null
      : switching && !phase ? t('player.coach.switch') : recovery || exercise?.id === 'march_heel_raise' ? null : run.pill?.label;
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
  const number = counting ? String(lead.value) : repCount != null ? `${repCount.rep}/${repCount.reps}` : clock(remaining);
  const spoken = !counting && repCount != null ? t('player.line.plain', repCount) : t('session.secondsLeftA11y', { count: counting ? lead.value : remaining });
  const label = finished ? t('player.cta.done') : playing ? t('player.cta.pause') : t('player.cta.resume');
  const toggle = () => {
    if (finished) {
      if (!run.closedDone.current) run.setCelebrating(true);
    } else if (playing) run.pauseByHand();
    else if (breakSegment != null) run.setPlaying(true);
    else run.resumeByHand();
  };
  const guide = guideFor(exercise?.id ?? '');
  const paper = guide?.timing.background ?? EXERCISE_PAPER[exercise?.id ?? ''] ?? DEFAULT_PAPER;
  const cueIndex = toeTempo && guide && reading
    ? stepAt(guide.timing, guideFrame(guide.timing, reading.into, { tempo: toeTempo }))
    : exercise?.id === 'march_heel_raise' || exercise?.id === 'star_reach' || exercise?.id === 'split_squat' ? 1 : frame.index;
  const stepCue = exercise?.id === 'ankle_rocks' ? exercise.cueKey
    : toeTempo && phase?.phase === 'down' ? null : steps[cueIndex]?.cueKey;
  const cue = rest || counting || stepCue == null ? null : t(stepCue);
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

  const [overview, setOverview] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const slide = useSharedValue(0);
  const origin = useSharedValue(0);
  const collapsed = floor + 154;
  const travel = Math.min(200, Math.max(151, available - top - 445));
  const gap = Math.max(100, available - top - 154 - 72);
  const artWidth = Math.max(1, Math.min(width, Math.floor((gap - 72) / 0.75)));
  const small = Math.min(1, Math.max(0.28, (gap - travel - 64) / (artWidth * 0.75)));
  const position = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - slide.value) * travel }] }));
  const fit = useAnimatedStyle(() => ({ transform: [
    { translateY: -slide.value * travel / 2 }, { scale: 1 - (1 - small) * slide.value },
  ] }));
  const caption = useAnimatedStyle(() => ({ transform: [{ translateY: -slide.value * travel }] }));
  const controls = useAnimatedStyle(() => ({ opacity: Math.min(1, slide.value * 2) }));
  const snap = (open: boolean) => {
    setExpanded(open);
    void Haptics.selectionAsync();
    slide.value = withTiming(open ? 1 : 0, { duration: reduced ? 0 : 240 });
  };
  const drag = Gesture.Pan().activeOffsetY([-6, 6]).failOffsetX([-20, 20])
    .onStart(() => { origin.value = slide.value; })
    .onUpdate((e) => { slide.value = Math.min(1, Math.max(0, origin.value - e.translationY / travel)); })
    .onFinalize((e, success) => {
      if (success) runOnJS(snap)(slide.value - e.velocityY / 2200 > 0.5);
      else if (slide.value !== 0 && slide.value !== 1) slide.value = withTiming(expanded ? 1 : 0);
    });
  const id = exercise?.id;
  const pilot = id != null && isPilot(id);
  const seconds = current?.seconds ?? 0;
  const tempo = work?.tempo ?? current?.cadence?.tempo ?? exercise?.tempo;
  const start = reading?.segment.start ?? (side?.last ? sideSwitchAt(seconds, tempo) : 0);
  const hold = work ? work.holdSec ?? undefined : exercise?.defaultHoldSec;
  const priorSegment = reading && current?.timeline?.[reading.index - 1];
  const releasing = !!breakSegment && guide?.timing.stay && priorSegment?.kind === 'work' && priorSegment.reps == null;
  const period = work && !tempo && (work.reps || (guide?.timing.stay && hold))
    ? work.seconds / (work.reps ?? 1) : undefined;
  const [lo, hi] = frame.window ?? [0, 0];
  const fraction = useDerivedValue(() => {
    if (hi <= lo) return 1;
    return Math.max(0, Math.min(1, (progress.value - lo) / (hi - lo)));
  });
  const timedRaise = !reduced && id === 'heel_raise_plain' && frame.side == null
    && (work?.tempo != null || current?.cadence?.tempo != null);
  const raisePhase = !counting && !switching && !breakSegment
    && (frame.phase === 'hold' || (hi > lo && (frame.phase === 'up' || frame.phase === 'down'))) ? frame.phase : undefined;
  const art = exercise && (
    <MotionStage exerciseId={exercise.id} steps={steps} index={frame.index} width={artWidth}
      side={pilot ? null : frame.side} phase={frame.phase} setup={counting || run.resting}
      active={running && active && !overview} reducedMotion={reduced || pilot}
      tempo={work?.tempo != null || current?.cadence != null}
      clock={!pilot && frame.window ? { progress, window: frame.window } : null}
      fallback={rest ? <Text style={s.name}>{t('player.break.rest')}</Text> : undefined} />
  );
  const prior = run.plan.slice(0, step).reduce((n, item) => n + item.seconds, 0);
  const total = run.plan.reduce((n, item) => n + item.seconds, 0);
  const mins = finished ? 0 : Math.max(1, Math.round((total - prior - elapsed) / 60));
  const bar = useAnimatedStyle(() => ({ width: `${Math.max(0, Math.min(1, progress.value)) * 100}%` }));
  const unmute = () => setSoundPrefs({ tempo: !sound.tempo });
  const openOverview = () => {
    run.pauseForQuestion();
    setOverview(true);
  };
  const line = run.swapNote ?? (rest ? t('player.break.rest') : switching ? t('player.coach.switch') : cue);
  const title = exercise == null ? run.move : t(exercise.titleKey);
  return (
    <GestureDetector gesture={swipe}>
      <View style={[s.screen, { backgroundColor: paper }]}>
        <View pointerEvents="none" style={[s.wash, { height: top + 145 }]} />
        <View pointerEvents="none" style={s.base} />
        <View style={[s.stage, { top: top + 64, bottom: collapsed + 86 }]}>
          {exercise != null && (
            <Animated.View style={[artwork, fit]}>
              {guide ? (
                <ExerciseGuide key={`${step}:${exercise.id}`} id={exercise.id} guide={guide} side={frame.side}
                  width={artWidth} active={active && !overview} playing={running && (!breakSegment || releasing)}
                  clock={{ progress, seconds, start, tickMs: run.tickMs, pace: { hold, tempo, period, releasing } }} />
              ) : timedRaise
                ? <PilotArt id="heel_raise_plain" steps={steps} target={frame.side} width={artWidth} progress={fraction} phase={raisePhase}>{art}</PilotArt>
                : art}
              <View pointerEvents="none" style={[s.edge, { top: 0, experimental_backgroundImage: `linear-gradient(180deg, ${paper}, ${paper}00)` }]} />
              <View pointerEvents="none" style={[s.edge, { bottom: 0, experimental_backgroundImage: `linear-gradient(0deg, ${paper}, ${paper}00)` }]} />
            </Animated.View>
          )}
        </View>
        {(counting || !playing) && !finished && !hideArt && (
          <Pressable accessibilityRole="button" accessibilityLabel={counting ? t('player.countIn.tapToStart') : label}
            style={s.veil} onPress={counting ? lead.finish : toggle}>
            <View style={s.prompt}>
              <Text style={s.message}>{t(counting ? 'player.countIn.getReady' : 'restCare.paused')}</Text>
              {sideLine && <Text style={s.promptSide}>{sideLine}</Text>}
              {current?.dose?.addWeight && <Text style={s.promptSide}>{t(current.dose.moreWeight ? 'exercises.strength.heavier' : 'exercises.strength.backpack')}</Text>}
            </View>
          </Pressable>
        )}
        {!finished && !counting && playing && (
          <Animated.View pointerEvents="none" style={[s.words, { bottom: collapsed + 17 }, caption]} accessibilityLiveRegion="polite">
            {(sideLine || phaseLabel) && <Text style={s.side} maxFontSizeMultiplier={1.2}>{sideLine ?? phaseLabel}</Text>}
            {line && <Text style={s.cue} maxFontSizeMultiplier={1.2}>{line}</Text>}
          </Animated.View>
        )}
        <View style={[s.top, { top: top + 12 }]}>
          {!playing && <CircleButton clear white icon={Cancel01Icon} label={t('player.close.a11y')} onPress={onClose} />}
          <CircleButton clear white icon={sound.tempo ? VolumeHighIcon : VolumeOffIcon} label={t('relief.sound')} onPress={unmute} />
          <View style={s.progress}>
            <View style={s.tracks}>
              {run.plan.map((part, index) => (
                <View key={index} style={[s.track, { flex: part.seconds }]}>
                  {index <= step && <Animated.View style={[s.completed, step === index && bar]} />}
                </View>
              ))}
            </View>
            <View style={s.times}>
              <Text style={s.time}>{clock(prior + elapsed)}</Text>
              <Text style={[s.time, s.remaining]} numberOfLines={1} adjustsFontSizeToFit>
                {t('testday.timeLeft', { time: t('quick.minutes', { count: mins }) })}
              </Text>
            </View>
          </View>
          <CircleButton clear white icon={playing && !finished ? PauseIcon : PlayIcon} label={`${spoken}. ${label}`} onPress={toggle} />
        </View>
        {!finished && <Animated.View style={[s.safety, { bottom: collapsed + 16 }, caption]}>
          <Pressable accessibilityRole="button" accessibilityLabel={t('widgets.painButton')} onPress={onPain}
            style={({ pressed }) => [s.pain, pressed && s.pressed]}>
            <HugeiconsIcon icon={BandageIcon} size={20} color="#202022" strokeWidth={2} />
            <Text style={s.painText} maxFontSizeMultiplier={1.25}>{t('widgets.painButton')}</Text>
          </Pressable>
        </Animated.View>}
        <Animated.View style={[s.dock, { height: collapsed + travel }, position]}>
          <GestureDetector gesture={drag}>
            <Animated.View style={s.tray}>
              <BlurView tint="light" intensity={70} style={StyleSheet.absoluteFill} />
              <Pressable accessibilityRole="button" accessibilityLabel={t(expanded ? 'relief.collapse' : 'relief.expand')}
                accessibilityState={{ expanded }} onPress={() => snap(!expanded)} style={s.handle}>
                <View style={s.notch} />
                <Text style={s.name} numberOfLines={2} maxFontSizeMultiplier={1.2}>{title}</Text>
              </Pressable>
              <View style={s.counter}>
                <CircleButton clear icon={ListViewIcon} label={t('relief.overview')} onPress={openOverview} />
                <View style={s.moveProgress}>
                  <Text style={s.timer} maxFontSizeMultiplier={1.25}>{number}</Text>
                  <View style={s.rail}><Animated.View style={[s.fill, bar]} /></View>
                </View>
                <Pressable accessibilityRole="button" accessibilityLabel={finished ? label : t('player.cta.skipA11y')}
                  onPress={finished ? toggle : skip} hitSlop={6} style={({ pressed }) => [s.forward, pressed && s.pressed]}>
                  <HugeiconsIcon icon={ArrowRight01Icon} size={24} color="#151515" />
                </Pressable>
              </View>
              <Animated.View style={[s.controls, { height: travel - 10 }, controls]} pointerEvents={expanded ? 'auto' : 'none'}
                accessibilityElementsHidden={!expanded} importantForAccessibility={expanded ? 'auto' : 'no-hide-descendants'}>
                <View style={s.group}>
                  <Action label={t('relief.guide')} icon={InformationCircleIcon} onPress={onInfo} />
                  <Action label={t('relief.sound')} icon={sound.tempo ? VolumeHighIcon : VolumeOffIcon} onPress={unmute} />
                  <Action label={t('relief.overview')} icon={ListViewIcon} onPress={openOverview} />
                </View>
                <View style={s.group}>
                  <Action label={t(step > 0 ? 'relief.previous' : 'player.coach.replayShort')} icon={step > 0 ? ArrowLeft01Icon : RefreshIcon} onPress={run.stepBack} />
                  <Action label={t('player.more.a11y')} icon={MoreHorizontalIcon} onPress={onMenu} />
                  <Action label={t('relief.quit')} icon={Cancel01Icon} onPress={onClose} />
                </View>
              </Animated.View>
            </Animated.View>
          </GestureDetector>
        </Animated.View>
        <WorkoutOverview visible={overview} current={step}
          steps={run.plan.flatMap((p) => p.exercise ? [{ exerciseId: p.exercise.id, seconds: p.seconds, dose: p.dose, restAfter: p.restAfter, fixedSide: p.fixedSide }] : [])}
          onClose={() => { setOverview(false); run.resumeAfterQuestion(); }} />
      </View>
    </GestureDetector>
  );
}

function Action({ label, icon, onPress }: { label: string; icon: IconSvgElement; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.action, pressed && s.pressed]}>
      <HugeiconsIcon icon={icon} size={22} color="#171719" />
      <Text style={s.actionText} maxFontSizeMultiplier={1.15} numberOfLines={2}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, overflow: 'hidden' },
  wash: { position: 'absolute', top: 0, width: '100%', experimental_backgroundImage: 'linear-gradient(180deg, #37322EF5, #473E36B8 52%, #473E3600)' },
  base: { position: 'absolute', bottom: 0, height: '31%', width: '100%', experimental_backgroundImage: 'linear-gradient(180deg, #916E4C00, #8D674BBF)' },
  stage: { position: 'absolute', left: 0, right: 0, alignItems: 'center', justifyContent: 'center' },
  edge: { position: 'absolute', width: '100%', height: 24 },
  words: { position: 'absolute', left: 16, right: '39%', gap: 3 },
  side: { ...fonts.semibold(17, -0.38), color: '#272329' },
  cue: { ...fonts.regular(17, -0.4), color: '#252024' },
  veil: { ...StyleSheet.absoluteFill, backgroundColor: '#18140F72', alignItems: 'center', justifyContent: 'center' },
  prompt: { alignItems: 'center', marginBottom: '25%', gap: 8 },
  promptSide: { ...fonts.medium(20), color: '#FFF' },
  message: { ...fonts.display(32, -1), color: '#FFF' },
  top: { position: 'absolute', left: 8, right: 8, flexDirection: 'row', alignItems: 'center', gap: 12 },
  progress: { flex: 1, gap: 6 },
  tracks: { flexDirection: 'row', gap: 4 },
  track: { height: 7, borderRadius: 4, backgroundColor: '#FFFFFF45', overflow: 'hidden' },
  completed: { height: '100%', backgroundColor: '#FFF' },
  times: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  remaining: { flexShrink: 1 },
  time: { ...fonts.medium(17, -0.55), color: '#FFF', fontVariant: ['tabular-nums'] },
  dock: { position: 'absolute', bottom: 0, left: 0, right: 0 },
  safety: { position: 'absolute', right: 14, maxWidth: '35%' },
  pain: { minHeight: 48,
    paddingHorizontal: 13, borderRadius: 24, backgroundColor: '#FFFFFFEF', flexDirection: 'row', gap: 7,
    justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#4FB9B6' },
  painText: { ...fonts.medium(17, -0.35), flexShrink: 1, color: '#171719' },
  tray: { flex: 1, borderTopLeftRadius: 27, borderTopRightRadius: 27, overflow: 'hidden', backgroundColor: '#F4EFEB6B',
    borderWidth: StyleSheet.hairlineWidth, borderColor: '#FFFFFFB5' },
  handle: { height: 101, alignItems: 'center', justifyContent: 'center', paddingTop: 32, paddingHorizontal: 16 },
  notch: { height: 5, width: 59, borderRadius: 4, position: 'absolute', top: 7, backgroundColor: '#20202247' },
  name: { ...fonts.display(22, -0.85), textAlign: 'center', color: '#171719' },
  counter: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 17, paddingRight: 24, gap: 19, height: 55 },
  moveProgress: { flex: 1, gap: 8, alignItems: 'center' },
  timer: { ...fonts.medium(19, -0.65), fontVariant: ['tabular-nums'], color: '#171719' },
  rail: { width: '100%', height: 6, borderRadius: 3, backgroundColor: '#19181A31', overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3, experimental_backgroundImage: 'linear-gradient(90deg, #40C0C8, #587FD4)' },
  forward: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderRadius: 20, backgroundColor: '#FFFFFFB5' },
  controls: { paddingTop: 21, paddingHorizontal: 20, gap: 9 },
  group: { flexDirection: 'row', flex: 1, gap: 9 },
  action: { flex: 1, gap: 6, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFFB8', borderRadius: 17, paddingHorizontal: 4 },
  actionText: { ...fonts.medium(17, -0.5), textAlign: 'center', color: '#171719' },
  pressed: { opacity: 0.5 },
});
