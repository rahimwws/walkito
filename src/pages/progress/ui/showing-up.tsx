import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { careDaysThisWeek, useCareStreakVisible } from '@/features/care-week';
import { colors, fonts } from '@/shared/config';
import { useLanguage, useT } from '@/shared/lib/i18n';

import type { WeekRecap } from '../model/week-recap';
import { Meta, NUMBER_SCALE, Rule, useLargeText } from './kit';

const DOT = 12;

/**
 * Showing up, in plain counts: every session so far, this week as three
 * numbers, and the month as one row that opens the calendar, with a dot for
 * each day finished. A day not done is as quiet as one still to come; nothing
 * marks a day missed.
 */
export function ShowingUp({
  total,
  recap,
  today,
  done,
  longest,
  onOpen,
}: {
  total: number;
  recap: WeekRecap;
  /** `YYYY-MM-DD`: which month, and which of its days are still to come. */
  today: string;
  /** The days of this month done, by day of the month. */
  done: ReadonlySet<number>;
  longest: number;
  onOpen: () => void;
}) {
  const t = useT();
  const language = useLanguage();
  const large = useLargeText();
  const showStreak = useCareStreakVisible();
  const [year, month, date] = today.split('-').map(Number);
  const count = done.size;
  const name = new Intl.DateTimeFormat(language, { month: 'long' }).format(new Date(year, month - 1, 1));
  const label = name.charAt(0).toLocaleUpperCase(language) + name.slice(1);
  const lead = (new Date(year, month - 1, 1).getDay() + 6) % 7;
  const length = new Date(year, month, 0).getDate();
  const cells: (number | null)[] = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
  const run = showStreak && longest > 0 ? t('careWeek.best', { days: t('streak.dayCount', { count: longest }) }) : null;
  const careDays = careDaysThisWeek(today);

  const week = [
    { key: 'showedUp', value: careDays, unit: t('careWeek.unit', { count: careDays }), a11y: t('careWeek.days', { count: careDays }) },
    { key: 'sessions', value: recap.sessions, unit: t('progress.unit.sessions', { count: recap.sessions }), a11y: t('weekRecap.sessionsA11y', { count: recap.sessions }) },
    { key: 'checkins', value: recap.checkins, unit: t('progress.unit.checkins', { count: recap.checkins }), a11y: t('weekRecap.checkinsA11y', { count: recap.checkins }) },
  ];

  return (
    <View style={styles.body}>
      <View accessible accessibilityLabel={t('progress.sessionsA11y', { count: total })}>
        <Text style={styles.big} maxFontSizeMultiplier={NUMBER_SCALE}>
          {total}
          <Text style={styles.bigUnit}>{' ' + t('progress.unit.sessions', { count: total })}</Text>
        </Text>
      </View>

      <View style={styles.week}>
        <Meta>{t('weekRecap.eyebrow')}</Meta>
        <View style={[styles.counts, large && styles.countsStacked]}>
          {week.map((item) => (
            <View key={item.key} style={large ? styles.countRow : styles.count} accessible accessibilityLabel={item.a11y}>
              <Text style={styles.countValue} maxFontSizeMultiplier={NUMBER_SCALE}>
                {item.value}
              </Text>
              <Meta style={styles.unit}>{item.unit}</Meta>
            </View>
          ))}
        </View>
      </View>

      <Rule />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={[label, t('careWeek.sessionDays', { count }), run].filter(Boolean).join('. ')}
        accessibilityHint={t('progress.month.hint')}
        onPress={() => {
          void Haptics.selectionAsync();
          onOpen();
        }}
        style={({ pressed }) => [styles.month, pressed && styles.pressed]}>
        <View style={styles.monthText}>
          <Text style={styles.monthName}>{label}</Text>
          <Meta>{t('careWeek.sessionDays', { count })}</Meta>
          {run != null && <Meta>{run}</Meta>}
        </View>
        <HugeiconsIcon icon={ArrowRight01Icon} size={20} color={colors.text3} strokeWidth={2} />
      </Pressable>
      <View style={styles.grid} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {weeks.map((row, r) => (
          <View key={r} style={styles.weekRow}>
            {row.map((day, c) => (
              <View key={c} style={styles.cell}>
                {day != null && (
                  <View
                    style={[
                      styles.dot,
                      done.has(day) ? styles.done : day > date ? styles.ahead : styles.past,
                      day === date && !done.has(day) && styles.today,
                    ]}
                  />
                )}
              </View>
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { gap: 14 },
  pressed: { opacity: 0.6 },
  big: { ...fonts.bold(56, -1.5), color: colors.text, fontVariant: ['tabular-nums'] },
  bigUnit: { ...fonts.regular(22), color: colors.text2 },
  week: { gap: 6 },
  counts: { flexDirection: 'row', gap: 12 },
  countsStacked: { flexDirection: 'column', gap: 8 },
  count: { flex: 1, gap: 2 },
  countRow: { flexDirection: 'row', alignItems: 'baseline', gap: 10 },
  countValue: { ...fonts.bold(28, -0.5), color: colors.text, fontVariant: ['tabular-nums'] },
  unit: { ...fonts.regular(17), flexShrink: 1 },
  month: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56 },
  monthText: { flex: 1, gap: 2 },
  monthName: { ...fonts.semibold(19), color: colors.text },
  grid: { gap: 8 },
  weekRow: { flexDirection: 'row' },
  cell: { flex: 1, alignItems: 'center' },
  dot: { width: DOT, height: DOT, borderRadius: DOT / 2 },
  done: { backgroundColor: colors.accent },
  past: { backgroundColor: colors.separator },
  ahead: { borderWidth: 1.5, borderColor: colors.separator },
  today: { borderWidth: 2, borderColor: colors.accent, backgroundColor: 'transparent' },
});
