import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import Cancel01Icon from '@hugeicons/core-free-icons/Cancel01Icon';
import PauseIcon from '@hugeicons/core-free-icons/PauseIcon';
import PlayIcon from '@hugeicons/core-free-icons/PlayIcon';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  ReduceMotion,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { useIntake } from '@/entities/profile';
import type { Segment } from '@/entities/program';
import { colors, fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { Action } from '@/shared/ui/dawn';
import { GuideStill } from '@/shared/ui/exercise-guide';

import { playCountInCue, preloadCountInSounds } from '../../model/count-in-sound';
import { CountdownRing } from '../test-day/countdown-ring';
import { GUTTER, GlyphButton, NUMERAL_SCALE, Rule, TITLE_SCALE, TextAction, dawnType, peach } from './dawn-parts';
import { StrengthQuestion, type StrengthFeedback } from './strength';

export type Break = Extract<Segment, { kind: 'rest' | 'switch' }>;

export type RestProps = Pick<StrengthFeedback, 'question' | 'answer'> & {
  /** The rest or change of foot under way, or null while a set is. */
  segment: Break | null;
  /** New for every break, so the bar starts afresh. */
  id: string | null;
  secondsLeft: number;
  /** The move's playhead (0-1) and length, which the bar is timed from. */
  progress: SharedValue<number>;
  moveMs: SharedValue<number>;
  running: boolean;
  playing: boolean;
  move: string;
  exerciseId: string | null;
  top: number;
  bottom: number;
  onSkip: () => void;
  onPause: () => void;
  onResume: () => void;
  onPain: () => void;
  onClose: () => void;
};

const FADE_IN_MS = 160;
const FADE_OUT_MS = 220;
const TICK_FROM = 3;

/**
 * The rest between sets, and the change of foot: one warm peach surface with
 * "Rest" or "Switch to your left foot" over a ring that empties around the
 * seconds in big accent digits, a pause that resumes on a tap, then what comes
 * next as an unboxed row with the move's drawing, and Skip rest as the one
 * action. The last three seconds tick like the count-in. Resuming
 * here starts the clock at once: there is no position to get into.
 */
export function Rest({
  segment,
  id,
  secondsLeft,
  progress,
  moveMs,
  running,
  playing,
  move,
  exerciseId,
  top,
  bottom,
  onSkip,
  onPause,
  onResume,
  onPain,
  onClose,
  question,
  answer,
}: RestProps) {
  const t = useT();
  const side = useIntake()?.side;
  const [mounted, setMounted] = useState(segment != null);
  const [shown, setShown] = useState<Break | null>(segment);
  const fade = useSharedValue(segment != null ? 1 : 0);
  const left = useSharedValue(1);

  useEffect(() => {
    if (segment != null) {
      setShown(segment);
      setMounted(true);
      if (segment.kind !== 'rest' || !segment.betweenMoves) preloadCountInSounds();
      fade.value = withTiming(1, { duration: FADE_IN_MS, easing: Easing.out(Easing.cubic), reduceMotion: ReduceMotion.System });
      return;
    }
    fade.value = withTiming(0, { duration: FADE_OUT_MS, easing: Easing.in(Easing.cubic), reduceMotion: ReduceMotion.System }, (finished) => {
      if (finished) runOnJS(setMounted)(false);
    });
  }, [segment, fade]);

  /** One linear run to empty while the clock moves; a clock, so never reduced. */
  const start = segment?.start ?? null;
  const seconds = segment?.seconds ?? null;
  useEffect(() => {
    cancelAnimation(left);
    if (start == null || seconds == null || seconds <= 0) return;
    const at = (Math.min(Math.max(progress.value, 0), 1) * moveMs.value) / 1000;
    const rest = Math.max(0, start + seconds - at);
    const from = rest / seconds;
    left.value = running
      ? withSequence(
          withTiming(from, { duration: 0, reduceMotion: ReduceMotion.Never }),
          withTiming(0, { duration: rest * 1000, easing: Easing.linear, reduceMotion: ReduceMotion.Never }),
        )
      : from;
  }, [id, start, seconds, running, progress, moveMs, left]);

  const ticked = useRef<string | null>(null);
  useEffect(() => {
    if (segment == null || (segment.kind === 'rest' && segment.betweenMoves) || !running || secondsLeft < 1 || secondsLeft > TICK_FROM) return;
    const key = `${id}:${secondsLeft}`;
    if (ticked.current === key) return;
    ticked.current = key;
    playCountInCue('tick');
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Rigid);
  }, [segment, running, secondsLeft, id]);

  const { fontScale, width, height } = useWindowDimensions();
  const stacked = fontScale > 1.6;
  const hostStyle = useAnimatedStyle(() => ({ opacity: fade.value }));

  if (!mounted || shown == null) return null;

  const live = segment != null;
  const isRest = shown.kind === 'rest';
  const title = isRest
    ? t('player.break.rest')
    : shown.to === 'left'
      ? t('player.break.switchLeft')
      : t('player.break.switchRight');
  const next = isRest && !shown.betweenMoves ? t('player.break.restNext', { set: shown.set, sets: shown.sets }) : t('player.countIn.nextUp');
  const compact = height - top - bottom < 620;
  const ring = Math.min(width - GUTTER * 2 - 40, stacked ? 168 : 224, Math.max(96, height - top - bottom - 530));

  return (
    <Animated.View style={[styles.host, { top, paddingBottom: bottom }, hostStyle]} pointerEvents={live ? 'auto' : 'none'}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} bounces={false}>
        <View style={[styles.peach, compact && styles.short]}>
          <Text maxFontSizeMultiplier={TITLE_SCALE} accessibilityRole="header" accessibilityLiveRegion="assertive" style={styles.title}>
            {title}
          </Text>
          <View
            accessible
            accessibilityRole="timer"
            accessibilityLabel={t('session.secondsLeftA11y', { count: secondsLeft })}>
            <CountdownRing size={ring} stroke={8} left={left} tone={{ fill: colors.accent, track: track }}>
              <Text
                maxFontSizeMultiplier={NUMERAL_SCALE}
                style={[styles.numeral, fonts.bold(ring * 0.3, -1.5), { lineHeight: ring * 0.36 }, !playing && styles.dim]}
                numberOfLines={1}
                adjustsFontSizeToFit>
                {String(Math.floor(secondsLeft / 60)).padStart(2, '0') + ':' + String(secondsLeft % 60).padStart(2, '0')}
              </Text>
            </CountdownRing>
          </View>
          <View style={styles.controls}>
            <View style={styles.side}>
              {!playing && <GlyphButton icon={Cancel01Icon} label={t('player.close.a11y')} onPress={onClose} />}
            </View>
            <GlyphButton
              icon={playing ? PauseIcon : PlayIcon}
              size={compact ? 44 : 56}
              iconSize={26}
              accent
              label={playing ? t('player.cta.pause') : t('player.cta.resume')}
              onPress={playing ? onPause : onResume}
            />
            <View style={styles.side}>
              <TextAction label={t('widgets.painButton')} onPress={onPain} />
            </View>
          </View>
        </View>

        {question && <View style={styles.question}><StrengthQuestion work={question} answer={answer} /></View>}
        <View
          style={[styles.next, compact && styles.short, stacked && styles.nextStacked]}
          accessible
          accessibilityLabel={`${next}. ${move}`}>
          {exerciseId != null && <GuideStill id={exerciseId} side={side} style={{ width: compact ? 72 : 96, height: compact ? 54 : 72 }} />}
          <View style={styles.nextText}>
            <Text style={styles.nextMeta}>
              {next}
            </Text>
            <Text style={styles.nextName}>{move}</Text>
          </View>
        </View>
        <Rule style={styles.rule} />

        <View style={[styles.actions, compact && styles.short]}>
          <Action label={isRest ? t('player.break.skipRest') : t('player.break.ready')} onPress={onSkip} />
        </View>
      </ScrollView>
    </Animated.View>
  );
}

const track = colors.accentSoft;

const styles = StyleSheet.create({
  host: { position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 50, backgroundColor: colors.bg },
  scroll: { flexGrow: 1 },
  peach: {
    backgroundColor: peach,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    borderCurve: 'continuous',
    paddingHorizontal: GUTTER,
    paddingTop: 14,
    paddingBottom: 20,
    alignItems: 'center',
    gap: 14,
  },
  title: { ...dawnType.title, color: colors.text, textAlign: 'center' },
  numeral: {
    color: colors.accent,
    fontVariant: ['tabular-nums'],
    textAlign: 'center',
  },
  dim: { color: colors.text3 },
  controls: { flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch' },
  side: { flex: 1, alignItems: 'center' },
  next: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: GUTTER, paddingTop: 24, paddingBottom: 20 },
  nextStacked: { flexDirection: 'column', alignItems: 'flex-start' },
  nextText: { flexShrink: 1, flexGrow: 1, gap: 2 },
  nextMeta: { ...fonts.regular(17), color: colors.text2 },
  nextName: { ...dawnType.header, color: colors.text },
  rule: { marginHorizontal: GUTTER },
  actions: { paddingHorizontal: GUTTER, paddingTop: 20, paddingBottom: 16, marginTop: 'auto' },
  short: { paddingTop: 6, paddingBottom: 6, gap: 6 },
  question: { marginHorizontal: 12 },
});
