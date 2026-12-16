import ArrowLeft01Icon from '@hugeicons/core-free-icons/ArrowLeft01Icon';
import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import Shield01Icon from '@hugeicons/core-free-icons/Shield01Icon';
import SunriseIcon from '@hugeicons/core-free-icons/SunriseIcon';
import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fromDateKey, toDateKey } from '@/entities/program';
import { colors, fonts, target } from '@/shared/config';
import { useLanguage, useT } from '@/shared/lib/i18n';

import type { CareMark, CareSummary } from '../model/week';

const MARKS = {
  full: { icon: Tick02Icon, label: 'careWeek.session' },
  checkin: { icon: SunriseIcon, label: 'careWeek.rating' },
  spare: { icon: Shield01Icon, label: 'careWeek.spare' },
} as const;

type Mark = Exclude<CareMark, 'none'>;

function DayIcon({ mark, small }: { mark: Mark; small?: boolean }) {
  return (
    <View style={[styles.circle, styles[mark], small && styles.small]}>
      <HugeiconsIcon
        icon={MARKS[mark].icon}
        size={small ? 15 : 21}
        color={mark === 'full' ? colors.onAccent : colors.accent}
        strokeWidth={mark === 'full' ? 3 : 2}
      />
    </View>
  );
}

export function CareCalendar({ summary, showSpares }: { summary: CareSummary; showSpares: boolean }) {
  const t = useT();
  const language = useLanguage();
  const { today, start } = summary;
  const [shown, setShown] = useState(today.slice(0, 7));
  const first = fromDateKey(`${shown}-01`);
  const year = first.getFullYear();
  const month = first.getMonth();
  const monthName = new Intl.DateTimeFormat(language, { month: 'long', year: 'numeric' }).format(first);
  const weekday = new Intl.DateTimeFormat(language, { weekday: 'narrow' });
  const dayName = new Intl.DateTimeFormat(language, { weekday: 'long', month: 'long', day: 'numeric' });
  const lead = (first.getDay() + 6) % 7;
  const length = new Date(year, month + 1, 0).getDate();
  const rows = Math.ceil((lead + length) / 7);

  return (
    <View style={styles.calendar}>
      <View style={styles.heading}>
        <Text style={styles.month} accessibilityRole="header" accessibilityLiveRegion="polite">
          {monthName.charAt(0).toLocaleUpperCase(language) + monthName.slice(1)}
        </Text>
        {([-1, 1] as const).map((by) => {
          const disabled = by < 0 ? shown <= start.slice(0, 7) : shown >= today.slice(0, 7);
          return (
            <Pressable
              key={by}
              accessibilityRole="button"
              accessibilityLabel={t(by < 0 ? 'progress.month.prev' : 'progress.month.next')}
              accessibilityState={{ disabled }}
              disabled={disabled}
              onPress={() => {
                void Haptics.selectionAsync();
                setShown(toDateKey(new Date(year, month + by, 1)).slice(0, 7));
              }}
              style={({ pressed }) => [styles.control, disabled && styles.disabled, pressed && styles.pressed]}>
              <HugeiconsIcon icon={by < 0 ? ArrowLeft01Icon : ArrowRight01Icon} size={22} color={colors.text} strokeWidth={2} />
            </Pressable>
          );
        })}
      </View>
      <View style={styles.row} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {Array.from({ length: 7 }, (_, i) => (
          <Text key={i} style={styles.weekday} maxFontSizeMultiplier={1.25}>{weekday.format(new Date(2024, 0, i + 1))}</Text>
        ))}
      </View>
      {Array.from({ length: rows }, (_, row) => (
        <View key={row} style={styles.row}>
          {Array.from({ length: 7 }, (_, column) => {
            const day = row * 7 + column + 1 - lead;
            if (day < 1 || day > length) return <View key={column} style={styles.cell} />;
            const date = new Date(year, month, day);
            const key = toDateKey(date);
            const actual = summary.mark(key);
            const mark = actual === 'spare' && !showSpares ? 'none' : actual;
            const label = dayName.format(date);
            return (
              <View
                key={column}
                style={styles.cell}
                accessible
                accessibilityLabel={key === today ? t('streakSheet.dayToday', { day: label }) : label}
                accessibilityValue={mark === 'none' ? undefined : { text: t(MARKS[mark].label) }}>
                <View style={[styles.frame, key === today && styles.today]}>
                  {mark === 'none' ? (
                    <Text style={[styles.date, (key > today || key < start) && styles.quiet]} maxFontSizeMultiplier={1.25}>{day}</Text>
                  ) : <DayIcon mark={mark} />}
                </View>
              </View>
            );
          })}
        </View>
      ))}
      <View style={styles.legend}>
        {(['full', 'checkin', 'spare'] as const).map((mark) => mark === 'spare' && !showSpares ? null : (
          <View style={styles.item} key={mark}>
            <DayIcon mark={mark} small />
            <Text style={styles.label}>{t(MARKS[mark].label)}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  calendar: { gap: 4 },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  month: { ...fonts.bold(22, -0.45), color: colors.text, flex: 1 },
  control: { width: target.min, height: target.min, borderRadius: target.min / 2, backgroundColor: colors.surface2, alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.32 },
  pressed: { opacity: 0.6 },
  row: { flexDirection: 'row' },
  weekday: { ...fonts.medium(17), textAlign: 'center', color: colors.text2, flex: 1, marginBottom: 4 },
  cell: { flex: 1, alignItems: 'center' },
  frame: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  today: { borderColor: colors.accent, borderWidth: 1.5 },
  circle: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  full: { backgroundColor: colors.accent },
  checkin: { backgroundColor: colors.accentSoft },
  spare: { borderWidth: 1, borderColor: colors.accent, borderStyle: 'dashed' },
  date: { ...fonts.medium(17), color: colors.text, fontVariant: ['tabular-nums'] },
  quiet: { color: colors.text3 },
  legend: { marginTop: 10, flexDirection: 'row', flexWrap: 'wrap', columnGap: 14, rowGap: 8 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 6, maxWidth: '100%' },
  small: { width: 22, height: 22, borderRadius: 11 },
  label: { ...fonts.regular(17), color: colors.text2, flexShrink: 1 },
});
