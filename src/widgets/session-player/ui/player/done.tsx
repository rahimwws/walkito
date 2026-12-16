import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  ReduceMotion,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  IN_SESSION_STOP_PAIN,
  addDays,
  dayNumberFor,
  exerciseById,
  fromDateKey,
  noteInSessionPain,
  planWeekOf,
  programState,
  stepBackAfterSession,
  todayKey,
  useNextSession,
  type DayType,
} from '@/entities/program';
import { CareWeek } from '@/features/care-week';
import { colors, fonts } from '@/shared/config';
import { useLanguage, useT, type Key } from '@/shared/lib/i18n';
import { holdReview } from '@/shared/lib/review';
import { Action, Feeling, Landscape } from '@/shared/ui/dawn';

import type { Feel } from '../../model/feel';
import { alreadyRecorded, rememberFeedback } from '../../model/session-done';
import { showFinishCare } from '../../model/tomorrow-care';
import { TITLE_SCALE, TextButton, ink } from './kit';
import { NotifyAsk } from './notify-ask';
import { PainSheet } from './sheets';

export type DoneProps = {
  visible: boolean;
  moves: number;
  /** Every set of every move, a hold counted as one. */
  sets: number;
  /** The session at the plan's dose, in whole minutes. */
  minutes: number;
  /** The plan day just done, for the day path; a routine has none. */
  dayNumber?: number | null;
  /** The development preview: every answer goes nowhere. */
  preview?: boolean;
  /** Stopped on a pain report rather than run to the end. */
  early?: boolean;
  partial?: boolean;
  /** Ask how it felt. */
  feedback?: boolean;
  dayOne?: boolean;
  /** When the session began, epoch ms. See alreadyRecorded. */
  startedAt: number;
  onClose: () => void;
};

/**
 * The four answers, in the order they are read. What the plan stores for each
 * is in `model/feel.ts`: "It hurt" is a hard session as far as the dose is
 * concerned; "Hard" keeps the level, as "Just right" does, since effort near
 * the limit is what the work is meant to reach.
 */
const FEELS: readonly { feel: Feel; label: Key }[] = [
  { feel: 'easy', label: 'sessionDone.feel.easy' },
  { feel: 'right', label: 'sessionDone.feel.right' },
  { feel: 'hard', label: 'sessionDone.feel.hard' },
  { feel: 'hurt', label: 'sessionDone.feel.hurt' },
];

/** The kind of work a day is, in the words the plan uses for it. */
const KIND_LABEL: Partial<Record<DayType, Key>> = {
  strength: 'pages.program.kindStrength',
  mobility: 'pages.program.kindMobility',
  balance: 'pages.program.kindBalance',
  recovery: 'pages.program.kindRecovery',
  test: 'testday.intro.title',
};

const IN_MS = 260;
const OUT_MS = 200;

export function Done({
  visible,
  moves,
  minutes,
  dayNumber = null,
  preview = false,
  early = false,
  partial = false,
  feedback = false,
  dayOne = false,
  startedAt,
  onClose,
}: DoneProps) {
  const t = useT();
  const language = useLanguage();
  const insets = useSafeAreaInsets();
  const { width, height, fontScale } = useWindowDimensions();
  const large = width < 360 || fontScale > 1.15;
  const upcoming = useNextSession();
  const care = showFinishCare({ moves, early, preview });
  const compact = care && height < 740;
  const landscapeHeight = Math.round(Math.min(height * 0.24, width * 0.45));
  const [mounted, setMounted] = useState(false);
  const [picked, setPicked] = useState<Feel | null>(null);
  const [askingPain, setAskingPain] = useState(false);
  const [easier, setEasier] = useState(false);
  const fade = useSharedValue(0);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const today = todayKey();

  useEffect(() => {
    if (visible) {
      setMounted(true);
      setPicked(null);
      setEasier(false);
      if (care && !partial) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      fade.value = withTiming(1, { duration: IN_MS, easing: Easing.out(Easing.cubic), reduceMotion: ReduceMotion.System });
      return;
    }
    setAskingPain(false);
    fade.value = withTiming(0, { duration: OUT_MS, easing: Easing.in(Easing.cubic), reduceMotion: ReduceMotion.System }, (finished) => {
      if (finished) runOnJS(setMounted)(false);
    });
  }, [visible, care, partial, fade]);

  // Apple's prompt waits while this screen is up, and comes once it has gone.
  useEffect(() => (visible ? holdReview() : undefined), [visible]);

  const hostStyle = useAnimatedStyle(() => ({ opacity: fade.value }));
  if (!mounted) return null;

  /** Out of the pain question, the safety line under "It hurt" is what to read next. */
  const closePain = () => {
    setAskingPain(false);
    setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 250);
  };

  const reportPain = (score: number) => {
    closePain();
    if (preview) return;
    if (!alreadyRecorded(startedAt)) noteInSessionPain(score);
    if (score >= IN_SESSION_STOP_PAIN) {
      stepBackAfterSession();
      setEasier(true);
    }
  };

  const makeEasier = () => {
    if (!preview) stepBackAfterSession();
    setEasier(true);
  };

  const date = new Intl.DateTimeFormat(language, { day: 'numeric', month: 'long' }).format(new Date(startedAt));
  const pendingToday = care && !dayOne && dayNumber === dayNumberFor(programState(), today);
  const next = pendingToday && upcoming?.date === today
    ? planWeekOf(today).days.find((day) => day.date > today && day.type !== 'rest')
      ?? planWeekOf(addDays(today, 7)).days.find((day) => day.type !== 'rest')
    : upcoming?.day;
  const nextLine =
    next != null && next.date > today
      ? t('sessionDone.nextOn', {
          day: new Intl.DateTimeFormat(language, { weekday: 'long', day: 'numeric', month: 'short' }).format(fromDateKey(next.date)),
        })
      : null;
  const nextKind = next == null ? undefined : KIND_LABEL[next.type];
  const nextNew = next?.exercises.find((e) => e.isNew === true);
  const nextDay =
    dayNumber == null || next == null || next.date <= today
      ? null
      : dayNumberFor(programState(), next.date);

  return (
    <Animated.View style={[styles.host, hostStyle]}>
      <ScrollView
        ref={scroll}
        contentContainerStyle={[styles.body, care && styles.careBody, compact && styles.compactBody]}
        showsVerticalScrollIndicator={false}>
        <Landscape
          width={width}
          height={landscapeHeight}
          evening={new Date().getHours() >= 17}
          style={[
            styles.art,
            care && { flexGrow: 1, height: Math.min(landscapeHeight, Math.ceil(width * 0.235)), maxHeight: landscapeHeight },
          ]}
        />
        <View style={styles.head}>
          <Text style={styles.date} maxFontSizeMultiplier={TITLE_SCALE}>
            {early || moves === 0 ? date : t('tomorrowCare.summary', { date, minutes })}
          </Text>
          <Text maxFontSizeMultiplier={TITLE_SCALE} accessibilityRole="header" style={styles.title}>
            {early ? t('widgets.sessionStoppedTitle') : partial || moves === 0 ? t('sessionDone.progress.label') : t('sessionDone.complete')}
          </Text>
          {early && <Text style={styles.lead}>{t('widgets.sessionStoppedBlurb')}</Text>}
        </View>
        {care && <CareWeek pendingToday={todayKey(startedAt) === today} />}
        {feedback && !early && moves > 0 && (
          <View style={[styles.section, compact && styles.compactSection]}>
            <Text maxFontSizeMultiplier={TITLE_SCALE} accessibilityRole="header" style={styles.question}>
              {t('sessionDone.feel.question')}
            </Text>
            <View style={styles.options} accessibilityRole="radiogroup" accessibilityLabel={t('sessionDone.feel.question')}>
              {FEELS.map((entry, i) => {
                const on = picked === entry.feel;
                return (
                  <Pressable
                    key={entry.feel}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: on }}
                    onPress={() => {
                      void Haptics.selectionAsync();
                      setPicked(entry.feel);
                      if (!preview) rememberFeedback(entry.feel, startedAt);
                      if (entry.feel === 'hurt') setAskingPain(true);
                    }}
                    style={({ pressed }) => [
                      styles.option,
                      compact && styles.compactOption,
                      large ? styles.optionFull : styles.optionHalf,
                      on && styles.optionOn,
                      pressed && styles.pressed,
                    ]}>
                    <Feeling index={i} size={compact ? 32 : 38} />
                    <Text style={styles.optionText}>{t(entry.label)}</Text>
                  </Pressable>
                );
              })}
            </View>
            {picked != null && picked !== 'hurt' && (
              <Text style={styles.ack} accessibilityLiveRegion="polite">
                {picked === 'right' || picked === 'hard' ? t('player.feedback.keeps') : t('player.feedback.adjusts')}
              </Text>
            )}
            {picked === 'hurt' && (
              <View style={[styles.card, styles.safety]}>
                <Text style={styles.safetyText}>{t('player.painRule.body')}</Text>
                {easier ? (
                  <Text style={styles.ack} accessibilityLiveRegion="polite">
                    {t('sessionDone.easierDone')}
                  </Text>
                ) : (
                  <TextButton label={t('sessionDone.easier')} onPress={makeEasier} style={styles.easier} />
                )}
              </View>
            )}
          </View>
        )}

        {care && visible && picked !== 'hurt' && <NotifyAsk dayOne={dayOne} />}
        {care && !dayOne && picked !== 'hurt' && nextLine != null && (
          <View style={[styles.card, styles.next]} accessible>
            {nextDay != null && nextDay > 0 && (
              <Text style={styles.nextTitle}>
                {nextNew != null
                  ? t('sessionDone.path.newMove', { day: nextDay, move: exerciseById(nextNew.id).title })
                  : nextKind != null
                    ? t('tomorrowCare.nextKind', { day: nextDay, kind: t(nextKind) })
                    : t('sessionDone.path.day', { day: nextDay })}
              </Text>
            )}
            <Text style={styles.lead}>{nextLine}</Text>
          </View>
        )}
      </ScrollView>

      <View style={[styles.dock, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Action label={t('player.cta.done')} onPress={onClose} />
      </View>

      <PainSheet visible={visible && askingPain} after onPick={reportPain} onCancel={closePain} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  host: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 100, backgroundColor: ink.canvas },
  body: { paddingHorizontal: 24, alignItems: 'stretch', gap: 12, paddingBottom: 16 },
  careBody: { flexGrow: 1, gap: 8, paddingBottom: 8 },
  compactBody: { gap: 6, paddingBottom: 6 },
  art: { marginHorizontal: -24 },
  pressed: { opacity: 0.6 },
  card: { borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.separator },
  head: { gap: 4 },
  date: { ...fonts.medium(17), color: ink.grey },
  title: { ...fonts.bold(31, -0.85), color: ink.text },
  lead: { ...fonts.regular(17), color: ink.grey },
  section: { gap: 8, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.separator },
  compactSection: { gap: 4, paddingTop: 6 },
  question: { ...fonts.bold(22, -0.4), color: ink.text },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  option: { minHeight: 70, paddingVertical: 8, alignItems: 'center', borderRadius: 18, gap: 5 },
  compactOption: { minHeight: 64, paddingVertical: 4 },
  optionHalf: { flexBasis: '22%', flexGrow: 1 },
  optionFull: { flexBasis: '46%', flexGrow: 1 },
  optionOn: { backgroundColor: colors.accentSoft },
  optionText: { ...fonts.medium(17, -0.15), color: ink.text, textAlign: 'center' },
  ack: { ...fonts.regular(17), color: ink.grey, paddingHorizontal: 4 },
  safety: { padding: 18, gap: 4 },
  safetyText: { ...fonts.regular(19), color: ink.text },
  easier: { alignSelf: 'flex-start', paddingHorizontal: 0 },
  next: { gap: 4, paddingTop: 12 },
  nextTitle: { ...fonts.bold(19), color: ink.text },
  dock: { paddingHorizontal: 24, paddingTop: 8, backgroundColor: ink.canvas },
});
