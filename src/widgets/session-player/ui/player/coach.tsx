import Backward01Icon from '@hugeicons/core-free-icons/Backward01Icon';
import BandageIcon from '@hugeicons/core-free-icons/BandageIcon';
import InformationCircleIcon from '@hugeicons/core-free-icons/InformationCircleIcon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { ReduceMotion, useAnimatedStyle, withTiming } from 'react-native-reanimated';

import { colors, fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { Action } from '@/shared/ui/dawn';
import { coachFrame, MotionStage } from '@/shared/ui/motion-stage';
import { ExerciseThumbnail } from '@/shared/ui/step-photos';

import { coachStepIndex, sidePrompt } from '../../model/coach';
import { COUNT_IN_FROM } from '../../model/count-in';
import { playCountInCue } from '../../model/count-in-sound';
import { sideSwitchAt } from '../../model/tempo';
import type { useSessionRun } from '../../model/use-session-run';
import { NUMERAL_SCALE, TITLE_SCALE } from './kit';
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
};

function clock(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

export function Coach({ run, active, hideArt, reduced, width, available, floor, isNew, onInfo, onPain }: Props) {
  const t = useT();
  const { fontScale } = useWindowDimensions();
  const {
    current, reading, step, steps, side, sideNow, move, counting, remaining, repCount, elapsed, phase,
    finished, playing, running, canPlay, ctaState, breakSegment, progress, sound,
  } = run;
  const exercise = current?.exercise;
  const recovery = exercise?.id === 'foot_roll' || exercise?.id === 'sole_massage';
  const lead = useLeadIn(finished ? null : run.countFrom, sound.tempo, () => run.setCountFrom(null), canPlay);
  const meter = useAnimatedStyle(() => ({ width: `${Math.max(0, Math.min(1, progress.value)) * 100}%` as const }));
  const artwork = useAnimatedStyle(() => ({
    opacity: hideArt ? withTiming(0, { duration: 200, reduceMotion: ReduceMotion.System }) : 1,
  }));
  const small = available < 690 || fontScale > 1.22;
  const stacked = fontScale > 1.2 || width < 360;
  const work = reading?.segment.kind === 'work' ? reading.segment : null;
  const nextSegment = reading == null ? undefined : current?.timeline?.[reading.index + 1];
  const prompt = sidePrompt(sideNow, elapsed - sideSwitchAt(current?.seconds ?? 0, current?.cadence?.tempo), side?.secondsLeft, reading, nextSegment, COUNT_IN_FROM);
  const switching = prompt === 'switchLeft' || prompt === 'switchRight';
  const rest = breakSegment?.kind === 'rest';
  const sideLine = run.sideText ?? (!rest && exercise?.id === 'foot_roll' ? t('player.coach.eachFoot') : null);
  const nextSide = prompt === 'nextLeft' || prompt === 'nextRight'
    ? t(`player.side.${run.role}.${prompt === 'nextLeft' ? 'left' : 'right'}`)
    : null;
  const phaseLabel = !playing && !finished
    ? t('restCare.paused')
    : counting ? t('player.countIn.getReady')
      : switching && !phase ? t('player.coach.switch') : recovery ? null : run.pill?.label;
  const next = rest
    ? t('player.break.restNext', { set: breakSegment.set, sets: breakSegment.sets })
    : nextSide != null
      ? t('player.nextA11y', { name: nextSide })
      : run.nextMove != null ? t('player.nextA11y', { name: run.nextMove }) : t('player.card.lastMove');
  const upcoming = !rest && nextSide == null && run.nextMove != null ? run.plan[step + 1]?.exercise : null;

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
  const cue = (() => {
    const stepCue = steps[frame.index]?.cueKey;
    if (rest) return null;
    if (counting || breakSegment != null) return stepCue != null ? t(stepCue) : exercise?.cue;
    if (frame.phase === 'hold' && (exercise?.id === 'heel_raise_plain' || exercise?.id === 'heel_raise_towel')) {
      return t('exercises.heelRaiseHold.step3');
    }
    if (exercise?.id === 'foot_roll') return t('player.coach.roll');
    return stepCue != null ? t(stepCue) : exercise?.cue;
  })();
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
  return (
    <>
      <ScrollView
        key={step}
        style={s.scroll}
        contentContainerStyle={s.body}
        showsVerticalScrollIndicator={false}
        bounces={false}>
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
                  <Text style={s.title}>{t('player.break.rest')}</Text>
                </View>
              ) : undefined}
            />
          </Animated.View>
        )}
        <View style={s.details}>
          <View style={[s.timerRow, stacked && s.stack]}>
            <Pressable
              accessibilityRole={counting ? 'button' : 'timer'}
              accessibilityLabel={counting ? `${spoken}. ${t('player.countIn.tapToStart')}` : spoken}
              disabled={!counting}
              onPress={lead.finish}
              style={s.timer}>
              <Text
                maxFontSizeMultiplier={NUMERAL_SCALE}
                adjustsFontSizeToFit
                numberOfLines={1}
                style={[s.numeral, small && s.smallNumeral, ctaState === 'paused' && s.paused]}>
                {number}
                {!counting && repCount != null && <Text style={s.unit}>{'/' + repCount.reps}</Text>}
              </Text>
            </Pressable>
            <View style={[s.signal, !stacked && s.remaining]}>
              {sideLine != null && (
                <Text
                  accessibilityLiveRegion="assertive"
                  adjustsFontSizeToFit
                  numberOfLines={1}
                  style={[s.side, switching && s.switching]}>
                  {sideLine}
                </Text>
              )}
              {phaseLabel != null && <Text style={s.phase}>{phaseLabel}</Text>}
            </View>
          </View>
          <View style={s.track}><Animated.View style={[s.fill, meter]} /></View>
          {isNew && <Text style={s.new}>{t('player.newToday')}</Text>}
          <Text accessibilityRole="header" style={s.title} maxFontSizeMultiplier={TITLE_SCALE}>{move}</Text>
          {cue != null && steps[frame.index]?.image !== null && <Text style={s.cue}>{cue}</Text>}
          {run.singleStepCue != null && !counting && !rest && <Text style={s.note}>{run.singleStepCue}</Text>}
          {(current?.addWeight || run.loadNote != null) && (
            <Text style={s.note}>{current?.addWeight ? t('player.load.backpack') : run.loadNote}</Text>
          )}
          <View style={[s.line, stacked && s.stack]}>
            {exercise != null && (
              <Pressable
                accessibilityRole="button"
                onPress={onInfo}
                style={({ pressed }) => [s.help, !stacked && s.inlineHelp, pressed && s.pressed]}>
                <HugeiconsIcon icon={InformationCircleIcon} size={21} color={colors.accent} strokeWidth={2} />
                <Text style={s.link}>{t('player.sheet.stepsTitle')}</Text>
              </Pressable>
            )}
            <View style={[s.context, !stacked && s.remaining]}>
              {work != null && work.sets > 1 && (
                <Text style={[s.note, s.next]}>{t('player.line.set', { set: work.set, sets: work.sets })}</Text>
              )}
              <View style={s.nextRow}>
                <Text style={[s.note, s.next, nextSide != null && s.new]}>{next}</Text>
                {upcoming != null && <ExerciseThumbnail exerciseId={upcoming.id} width={52} />}
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
      <View style={[s.footer, { paddingBottom: floor }]}>
        {run.swapNote != null && !finished && (
          <Text accessibilityLiveRegion="polite" style={s.toast}>{run.swapNote}</Text>
        )}
        <Action label={label} play={ctaState === 'paused'} onPress={toggle} />
        {!finished && (
          <View style={s.options}>
            {step > 0 && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('player.cta.backA11y')}
                onPress={run.stepBack}
                style={({ pressed }) => [s.back, pressed && s.pressed]}>
                <HugeiconsIcon icon={Backward01Icon} size={22} color={colors.text} strokeWidth={2} />
              </Pressable>
            )}
            {exercise != null && (
              <Pressable accessibilityRole="button" onPress={onPain} style={({ pressed }) => [s.option, pressed && s.pressed]}>
                <HugeiconsIcon icon={BandageIcon} size={21} color={colors.text} strokeWidth={2} />
                <Text style={s.optionText}>{t('widgets.painButton')}</Text>
              </Pressable>
            )}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={breakSegment == null ? t('player.cta.skipA11y') : undefined}
              accessibilityHint={breakSegment != null ? undefined : t('player.skip.hint')}
              onPress={breakSegment != null ? run.skipSegment : run.skipMove}
              style={({ pressed }) => [s.option, pressed && s.pressed]}>
              <Text style={s.optionText}>
                {breakSegment == null ? t('player.cta.skip') : t(breakSegment.kind === 'rest' ? 'player.break.skipRest' : 'player.break.ready')}
              </Text>
            </Pressable>
          </View>
        )}
      </View>
    </>
  );
}

const s = StyleSheet.create({
  scroll: { flex: 1 },
  body: { flexGrow: 1 },
  hidden: { opacity: 0 },
  rest: { paddingHorizontal: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
  details: { paddingHorizontal: 24, paddingTop: 8 },
  timerRow: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 72 },
  stack: { flexDirection: 'column', alignItems: 'stretch', gap: 4 },
  remaining: { flex: 1 },
  timer: { minWidth: '40%', flexShrink: 1 },
  numeral: { ...fonts.bold(59, -2), fontVariant: ['tabular-nums'], color: colors.text },
  smallNumeral: { ...fonts.bold(48, -1.6) },
  unit: { ...fonts.semibold(26, -0.5), color: colors.text2 },
  paused: { color: colors.text2 },
  signal: { alignItems: 'flex-end' },
  side: { ...fonts.bold(22, -0.4), color: colors.accent, textAlign: 'right' },
  switching: { ...fonts.bold(20, -0.3), backgroundColor: colors.accent, color: colors.onAccent, borderRadius: 12, borderCurve: 'continuous', overflow: 'hidden', paddingHorizontal: 8, paddingVertical: 4 },
  phase: { ...fonts.semibold(18, -0.25), color: colors.text, textAlign: 'right' },
  track: { height: 5, overflow: 'hidden', borderRadius: 3, backgroundColor: colors.separator, marginVertical: 10 },
  fill: { height: 5, backgroundColor: colors.accent },
  title: { ...fonts.bold(26, -0.65), color: colors.text, paddingVertical: 4 },
  cue: { ...fonts.regular(19, -0.25), color: colors.text, minHeight: 48 },
  new: { ...fonts.semibold(17), color: colors.accent },
  note: { ...fonts.regular(17), color: colors.text2 },
  context: { gap: 4 },
  nextRow: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'flex-end' },
  next: { flexShrink: 1, textAlign: 'right' },
  line: { flexDirection: 'row', gap: 12, alignItems: 'center', paddingTop: 6 },
  help: { flexShrink: 1, minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 6 },
  inlineHelp: { maxWidth: '50%' },
  link: { ...fonts.semibold(17, -0.2), color: colors.accent, flexShrink: 1 },
  footer: { paddingTop: 6, paddingHorizontal: 24, gap: 4 },
  toast: { ...fonts.medium(17), textAlign: 'center', color: colors.onInk, backgroundColor: colors.ink, padding: 10, borderRadius: 16, borderCurve: 'continuous', overflow: 'hidden', marginBottom: 4 },
  options: { flexDirection: 'row', gap: 12 },
  back: { width: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  option: { flex: 1, minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  optionText: { ...fonts.medium(17, -0.2), color: colors.text, textAlign: 'center', flexShrink: 1 },
  pressed: { opacity: 0.55 },
});
