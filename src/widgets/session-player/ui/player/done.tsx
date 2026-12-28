import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, ReduceMotion, runOnJS, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { useIntake } from '@/entities/profile';
import { todayKey } from '@/entities/program';
import { rateRelief, type Feeling } from '@/entities/relief';
import { NextQuestion, nextAsk, stopped } from '@/features/next-session';
import { colors, fonts, v3MaxScale } from '@/shared/config';
import { useT, type Key } from '@/shared/lib/i18n';
import { holdReview } from '@/shared/lib/review';
import { useTokens } from '@/shared/lib/theme';
import { GuideStill } from '@/shared/ui/exercise-guide';
import { MascotStill, celebrateRig } from '@/shared/ui/mascot';
import { SIDE, SkipLink, SlabButton, Wash } from '@/shared/ui/ref-kit';

import type { Feel } from '../../model/feel';
import { rememberFeedback } from '../../model/session-done';
import { showFinishCare } from '../../model/tomorrow-care';
import { TITLE_SCALE } from './kit';
import { StrengthSummary, type StrengthFeedback } from './strength';

export type DoneProps = {
  strength?: StrengthFeedback;
  visible: boolean;
  moves: number;
  /** Every set of every move, a hold counted as one. */
  sets: number;
  /** The session at the plan's dose, in whole minutes. */
  minutes: number;
  /** The moves done, in order, for the path on the rating screen. */
  exerciseIds?: readonly string[];
  /** The plan day just done; a routine has none. */
  dayNumber?: number | null;
  /** The development preview: every answer goes nowhere. */
  preview?: boolean;
  /** Stopped on a pain report rather than run to the end. */
  early?: boolean;
  partial?: boolean;
  /** Ask how the foot feels now. */
  feedback?: boolean;
  dayOne?: boolean;
  /** When the session began, epoch ms. See alreadyRecorded. */
  startedAt: number;
  onClose: () => void;
};

/** Worse, the same, better: three stops on Alan's line, in reading order. */
const FEELINGS: readonly { feeling: Feeling; label: Key; feel: Feel }[] = [
  { feeling: 'worse', label: 'relief.rate.worse', feel: 'hurt' },
  { feeling: 'same', label: 'relief.rate.same', feel: 'right' },
  { feeling: 'better', label: 'relief.rate.better', feel: 'right' },
];

const IN_MS = 260;
const OUT_MS = 200;

type Phase = 'did' | 'rate' | 1 | 3;

/**
 * The end of a session, as Alan ends one: "You did it" over the mascot, then
 * how the foot feels now on a three-stop line, then the next session.
 */
export function Done({ visible, moves, minutes, exerciseIds = [], preview = false, early = false, partial = false, feedback = false, startedAt, onClose, strength, dayOne }: DoneProps) {
  const t = useT();
  const insets = useSafeAreaInsets();
  const { fontScale } = useWindowDimensions();
  const care = showFinishCare({ moves, early, preview });
  const [mounted, setMounted] = useState(false);
  const [phase, setPhase] = useState<Phase>('did');
  const [picked, setPicked] = useState<Feeling>('same');
  const fade = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      setPhase('did');
      setPicked('same');
      if (care && !partial) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      fade.value = withTiming(1, { duration: IN_MS, easing: Easing.out(Easing.cubic), reduceMotion: ReduceMotion.System });
      return;
    }
    fade.value = withTiming(0, { duration: OUT_MS, easing: Easing.in(Easing.cubic), reduceMotion: ReduceMotion.System }, (finished) => {
      if (finished) runOnJS(setMounted)(false);
    });
  }, [visible, care, partial, fade]);

  // Apple's prompt waits while this screen is up, and comes once it has gone.
  useEffect(() => (visible ? holdReview() : undefined), [visible]);

  const hostStyle = useAnimatedStyle(() => ({ opacity: fade.value }));
  if (!mounted) return null;

  const rates = feedback && !early && moves > 0;
  const summary = strength && (strength.question || strength.changes.length) ? strength : null;
  const compact = summary || (dayOne && fontScale > 1);
  const afterRate = () => {
    const ask = care && feedback && !partial && !stopped() ? nextAsk() : null;
    if (ask) setPhase(ask);
    else onClose();
  };
  const afterDid = () => (rates ? setPhase('rate') : afterRate());
  const rate = () => {
    if (!preview) {
      rateRelief(picked, todayKey(startedAt), startedAt, exerciseIds);
      rememberFeedback(FEELINGS.find((entry) => entry.feeling === picked)?.feel ?? 'right', startedAt);
    }
    afterRate();
  };

  return (
    <Animated.View style={[styles.host, hostStyle]}>
      {phase === 'did' && (
        <View style={[styles.fill, { paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 16) }]}>
          <ScrollView style={styles.did} contentContainerStyle={compact && styles.compact}>
            <View style={compact ? styles.smallHero : styles.hero}>
              <Glow />
              <MascotStill rig={celebrateRig} size={compact ? 160 : 230} />
            </View>
            <View style={styles.didText}>
              <Text style={styles.didTitle} accessibilityRole="header" maxFontSizeMultiplier={dayOne ? v3MaxScale.title : TITLE_SCALE}>
                {early ? t('widgets.sessionStoppedTitle') : t('relief.done.title')}
              </Text>
              <Text style={styles.didLine} maxFontSizeMultiplier={dayOne ? v3MaxScale.body : undefined}>{early ? t('widgets.sessionStoppedBlurb') : t('relief.done.minutes', { minutes })}</Text>
            </View>
            {summary && <StrengthSummary {...summary} />}
          </ScrollView>
          <SlabButton label={t('onboarding.cta.next')} onPress={afterDid} style={styles.bottomButton} />
        </View>
      )}

      {phase === 'rate' && (
        <View style={[styles.fill, { paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 16) }]}>
          <Wash top from={0.36} />
          <SkipLink label={t('onboarding.cta.skip')} onPress={afterRate} />
          <Path ids={exerciseIds} title={t('sessionDone.complete')} />
          <View style={styles.rateCard}>
            <Text style={styles.question} accessibilityRole="header" maxFontSizeMultiplier={TITLE_SCALE}>
              {t('relief.rate.question')}
            </Text>
            <Text style={styles.value} accessibilityLiveRegion="polite">
              {t(FEELINGS.find((entry) => entry.feeling === picked)?.label ?? 'relief.rate.same')}
            </Text>
            <Stops picked={picked} onPick={setPicked} />
            <View style={styles.ends}>
              <Text style={styles.end}>{t('relief.rate.worse')}</Text>
              <Text style={styles.end}>{t('relief.rate.better')}</Text>
            </View>
            {picked === 'worse' && <Text style={styles.safety}>{t('player.painRule.body')}</Text>}
            <SlabButton label={t('player.cta.done')} onPress={rate} style={styles.cardButton} />
          </View>
        </View>
      )}

      {typeof phase === 'number' && <NextQuestion after={phase} onDone={onClose} />}
    </Animated.View>
  );
}

/** The soft round light behind Alan's bear. */
function Glow() {
  const tokens = useTokens();
  return (
    <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
      <Defs>
        <RadialGradient id="glow" cx="50%" cy="50%" r="50%">
          <Stop offset={0} stopColor={tokens.colors.accentSoft} stopOpacity={1} />
          <Stop offset={0.75} stopColor={tokens.colors.accentSoft} stopOpacity={0.6} />
          <Stop offset={1} stopColor={tokens.colors.accentSoft} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Rect x={0} y={0} width="100%" height="100%" fill="url(#glow)" />
    </Svg>
  );
}

/** The moves just done down a dashed line, each ticked, the first named. */
function Path({ ids, title }: { ids: readonly string[]; title: string }) {
  const side = useIntake()?.side;
  const shown = ids.slice(0, 2);
  return (
    <View style={styles.path} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {shown.map((id, index) => {
        return (
          <View key={`${id}-${index}`} style={styles.pathRow}>
            {index > 0 && <View style={styles.dash} />}
            <View style={styles.thumb}><GuideStill id={id} side={side} resizeMode="cover" style={styles.thumbImage} /></View>
            <View style={styles.tick}>
              <HugeiconsIcon icon={Tick02Icon} size={18} color={colors.onTone} strokeWidth={3} />
            </View>
            {index === 0 && (
              <Text style={styles.pathTitle} maxFontSizeMultiplier={TITLE_SCALE}>
                {title}
              </Text>
            )}
          </View>
        );
      })}
    </View>
  );
}

function Stops({ picked, onPick }: { picked: Feeling; onPick: (feeling: Feeling) => void }) {
  const t = useT();
  const at = FEELINGS.findIndex((entry) => entry.feeling === picked);
  return (
    <View style={styles.stops} accessibilityRole="radiogroup">
      <View style={styles.line}>
        <View style={[styles.lineOn, { width: `${at * 50}%` }]} />
      </View>
      {FEELINGS.map((entry, index) => (
        <Pressable
          key={entry.feeling}
          accessibilityRole="radio"
          accessibilityLabel={t(entry.label)}
          accessibilityState={{ selected: index === at }}
          onPress={() => {
            void Haptics.selectionAsync();
            onPick(entry.feeling);
          }}
          style={[styles.stop, { left: `${index * 50}%` }]}>
          <View style={[styles.dot, index === at && styles.knob, index < at && styles.dotOn]} />
        </Pressable>
      ))}
    </View>
  );
}

const THUMB = 72;
const STOP_HIT = 44;

const styles = StyleSheet.create({
  host: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 100, backgroundColor: colors.surface },
  fill: { flex: 1 },
  did: { marginBottom: 92 },
  compact: { flexGrow: 1, justifyContent: 'center', gap: 16, paddingBottom: 12 },
  smallHero: { height: 190, alignItems: 'center', justifyContent: 'center' },
  hero: { marginTop: 50, height: 385, alignItems: 'center', justifyContent: 'center', marginHorizontal: -8 },
  didText: { paddingHorizontal: 28, gap: 12, alignItems: 'center' },
  didTitle: { ...fonts.semibold(24), color: colors.text, textAlign: 'center' },
  didLine: { ...fonts.regular(17), lineHeight: 28, color: colors.text2, textAlign: 'center' },
  bottomButton: { position: 'absolute', left: SIDE, right: SIDE, bottom: 34 },
  path: { paddingLeft: 45, paddingTop: 100, gap: 0 },
  pathRow: { height: THUMB, marginBottom: 111, flexDirection: 'row', alignItems: 'center' },
  dash: { position: 'absolute', left: THUMB / 2, top: -111, height: 111, borderLeftWidth: 2, borderStyle: 'dashed', borderColor: colors.separator },
  thumb: { width: THUMB, height: THUMB, borderRadius: 16, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: colors.surface2 },
  thumbImage: { width: THUMB, height: THUMB },
  tick: {
    position: 'absolute',
    left: THUMB - 16,
    top: -14,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.good,
    borderWidth: 3,
    borderColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pathTitle: { ...fonts.semibold(22), color: colors.text, marginLeft: 40, flex: 1, alignSelf: 'flex-start', marginTop: -10 },
  rateCard: {
    position: 'absolute',
    left: SIDE,
    right: SIDE,
    bottom: 34,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.separator,
    padding: 16,
    paddingTop: 20,
  },
  question: { ...fonts.semibold(22), lineHeight: 32, color: colors.text },
  value: { ...fonts.regular(17), color: colors.text2, textAlign: 'center', marginTop: 16 },
  stops: { height: STOP_HIT, marginTop: 6, marginHorizontal: STOP_HIT / 2 - 12, justifyContent: 'center' },
  line: { height: 4, borderRadius: 2, backgroundColor: colors.accentSoft, overflow: 'hidden' },
  lineOn: { height: 4, backgroundColor: colors.accent },
  stop: { position: 'absolute', top: 0, width: STOP_HIT, height: STOP_HIT, marginLeft: -STOP_HIT / 2, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.accentSoft },
  dotOn: { backgroundColor: colors.accent },
  knob: { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.accent, borderWidth: 3, borderColor: colors.surface },
  ends: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 2 },
  end: { ...fonts.regular(17), color: colors.text2 },
  safety: { ...fonts.regular(17), color: colors.text, marginTop: 12 },
  cardButton: { marginTop: 18, height: 50, borderRadius: 22 },
});
