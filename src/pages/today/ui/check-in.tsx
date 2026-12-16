import Alert02Icon from '@hugeicons/core-free-icons/Alert02Icon';
import PencilEdit02Icon from '@hugeicons/core-free-icons/PencilEdit02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { useIntake } from '@/entities/profile';
import {
  checkInOn,
  currentDay,
  isFirstStepTime,
  logPain,
  morningCopy,
  morningHistory,
  settleOffset,
  useLogsVersion,
} from '@/entities/program';
import { SafetySheet } from '@/features/safety-check';
import { colors, fonts, target } from '@/shared/config';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { Feeling } from '@/shared/ui/dawn';
import { REPLAY_MASK } from '@/shared/ui/replay-mask';
import { useSplashRevealed } from '@/shared/ui/splash';

import { ANSWERS, ANSWER_SCORE, answerFor, answerLabel, type Answer } from '../model/check-in';
import { SCORES, SCORE_UNTIL_HOUR, firstWeekStepDown, saveMorningScore } from '../model/morning-score';
import { MorningWeek } from './morning-week';

export function CheckIn({ gentle, requested, onRated }: { gentle: boolean; requested: boolean; onRated: () => void }) {
  const t = useT();
  const language = useLanguage();
  const router = useRouter();
  const intake = useIntake();
  useLogsVersion();
  const history = morningHistory(intake);
  const { day, today } = history;
  const answer = checkInOn(day);
  const [editing, setEditing] = useState(false);
  const { fontScale } = useWindowDimensions();
  const { checkin } = useLocalSearchParams<{ checkin?: string }>();
  const revealed = useSplashRevealed();
  const numeric = today != null || (answer == null && (requested || new Date().getHours() < SCORE_UNTIL_HOUR));
  const answered = numeric ? today != null : answer != null;
  const { result, start, comparison, highlight } = morningCopy(history, language, t);

  const record = (choice: Answer) => {
    const now = Date.now();
    if (day !== currentDay(now) || day < 1 || (!editing && checkInOn(day) != null)) return;
    void Haptics.selectionAsync();
    logPain(day, ANSWER_SCORE[choice], answer?.zones, now, answer == null && isFirstStepTime(now) ? 'firstSteps' : 'day');
    settleOffset(day);
    setEditing(false);
  };

  useEffect(() => {
    if (!revealed || (checkin !== 'fine' && checkin !== 'hurts' && checkin !== 'open')) return;
    router.setParams({ checkin: undefined });
    if (checkin === 'fine' && today == null && answer == null) record('fine');
  }, [checkin, revealed]);

  function score(value: number) {
    if (!saveMorningScore(day, value, editing)) return;
    void Haptics.selectionAsync();
    setEditing(false);
    onRated();
    AccessibilityInfo.announceForAccessibility(t('morningCare.today', { value }));
  }

  if (day < 1) return null;
  return (
    <View style={styles.root} {...REPLAY_MASK}>
      {!editing && answered ? (
        <>
          <View style={styles.row}>
            <Text style={styles.result}>
              {result ?? (answer != null && t('home.today.check.answered', { answer: t(answerLabel(answerFor(answer.score), false)) }))}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('home.today.check.change')}
              onPress={() => setEditing(true)}
              style={({ pressed }) => [styles.edit, pressed && styles.pressed]}>
              <HugeiconsIcon icon={PencilEdit02Icon} size={24} color={colors.text} strokeWidth={1.8} />
            </Pressable>
          </View>
          {today != null && (
            <>
              {start != null && <Text style={styles.detail}>{start}</Text>}
              {history.total > 0 && <MorningWeek history={history} />}
              <Text style={styles.detail}>
                {comparison ?? (history.total === 0 ? t('morningCare.baseline') : t('morningCare.untilThree', { done: history.total }))}
              </Text>
              {highlight != null && <Text style={styles.highlight}>{highlight}</Text>}
              {!gentle && firstWeekStepDown(day, today) && <Text style={styles.detail}>{t('home.today.score.lighter')}</Text>}
            </>
          )}
        </>
      ) : (
        <>
          <Text style={styles.question} accessibilityRole="header">
            {t(numeric ? 'home.today.check.morning' : 'home.today.check.day')}
          </Text>
          {numeric ? (
            <>
              <Text style={styles.detail}>{t('morningCare.prompt')}</Text>
              <ScrollView
                horizontal
                contentContainerStyle={styles.scale}
                style={styles.scaleFrame}
                accessibilityRole="radiogroup"
                accessibilityLabel={t('home.today.check.morning')}>
                {SCORES.map((n) => {
                  const picked = n === today;
                  return (
                    <Pressable
                      key={n}
                      accessibilityRole="radio"
                      accessibilityLabel={n === 0 ? t('dawnProgress.axis.none') : n === 10 ? t('dawnProgress.axis.worst') : t('home.today.score.a11y', { n })}
                      accessibilityState={{ checked: picked }}
                      hitSlop={{ left: 1, right: 1 }}
                      onPress={() => score(n)}
                      style={({ pressed }) => [
                        styles.chip,
                        { minWidth: fontScale > 1.2 ? Math.max(target.min, Math.ceil(24 * fontScale)) : 26 },
                        picked && styles.picked,
                        pressed && styles.pressed,
                      ]}>
                      <Text numberOfLines={1} style={[styles.number, picked && styles.selectedText]}>{n}</Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
              <View style={styles.ends}>
                <Text style={styles.detail}>{t('dawnProgress.axis.none')}</Text>
                <Text style={styles.detail}>{t('dawnProgress.axis.worst')}</Text>
              </View>
            </>
          ) : (
            <View style={styles.words}>
              {ANSWERS.map((choice, index) => {
                const picked = answer != null && answerFor(answer.score) === choice;
                return (
                  <Pressable
                    key={choice}
                    accessibilityRole="button"
                    accessibilityState={{ selected: picked }}
                    onPress={() => record(choice)}
                    style={({ pressed }) => [styles.word, fontScale >= 1.35 && styles.stacked, picked && styles.picked, pressed && styles.pressed]}>
                    <Feeling index={index} />
                    <Text style={[styles.wordText, picked && styles.selectedText]}>{t(answerLabel(choice, false))}</Text>
                  </Pressable>
                );
              })}
            </View>
          )}
          {editing && (
            <Pressable accessibilityRole="button" onPress={() => setEditing(false)} style={styles.cancel}>
              <Text style={styles.linkText}>{t('common.cancel')}</Text>
            </Pressable>
          )}
        </>
      )}
      {!gentle && <SafetyLink />}
    </View>
  );
}

function SafetyLink() {
  const t = useT();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('home.somethingNew')}
        onPress={() => setOpen(true)}
        style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
        <HugeiconsIcon icon={Alert02Icon} color={colors.accent} size={22} strokeWidth={1.8} />
        <View style={styles.linkCopy}>
          <Text style={styles.linkText}>{t('home.somethingNewTitle')}</Text>
          <Text style={styles.detail}>{t('home.somethingNewSub')}</Text>
        </View>
      </Pressable>
      <SafetySheet visible={open} onClose={() => setOpen(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  root: { paddingVertical: 16, marginBottom: 20, borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.separator, gap: 10 },
  row: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  question: { ...fonts.bold(22, -0.45), color: colors.text },
  result: { ...fonts.semibold(20, -0.3), color: colors.text, flex: 1, fontVariant: ['tabular-nums'] },
  detail: { ...fonts.regular(17), color: colors.text2, fontVariant: ['tabular-nums'] },
  highlight: { ...fonts.medium(17), color: colors.text },
  edit: { minWidth: target.min, minHeight: target.min, alignItems: 'center', justifyContent: 'center' },
  cancel: { minHeight: target.min, justifyContent: 'center', alignSelf: 'center' },
  scaleFrame: { flexGrow: 0 },
  scale: { flexGrow: 1, gap: 3 },
  chip: { flexGrow: 1, flexBasis: 0, minHeight: 52, paddingVertical: 8, borderRadius: 12, borderCurve: 'continuous', backgroundColor: colors.surface2, alignItems: 'center', justifyContent: 'center' },
  number: { ...fonts.semibold(17), color: colors.text, fontVariant: ['tabular-nums'] },
  ends: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', columnGap: 12, rowGap: 4 },
  words: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  word: { minHeight: target.primary, flexGrow: 1, flexBasis: '22%', borderRadius: 18, gap: 6, alignItems: 'center', paddingHorizontal: 2, paddingVertical: 8 },
  stacked: { flexBasis: '45%' },
  wordText: { ...fonts.medium(17), color: colors.text, textAlign: 'center' },
  picked: { backgroundColor: colors.accent },
  selectedText: { color: colors.onAccent },
  link: { flexDirection: 'row', minHeight: target.min, alignItems: 'center', gap: 10, paddingVertical: 6 },
  linkCopy: { flex: 1, gap: 2 },
  linkText: { ...fonts.semibold(17), color: colors.accent },
  pressed: { opacity: 0.65 },
});
