import ArrowLeft01Icon from '@hugeicons/core-free-icons/ArrowLeft01Icon';
import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import CircleIcon from '@hugeicons/core-free-icons/CircleIcon';
import ClipboardCheckIcon from '@hugeicons/core-free-icons/ClipboardCheckIcon';
import MinusSignIcon from '@hugeicons/core-free-icons/MinusSignIcon';
import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  addDays,
  plannedTest,
  planSessionDone,
  planWeekOf,
  programState,
  storedWeeks,
  todayKey,
  useLogsVersion,
  usePlanVersion,
  weekStartOf,
} from '@/entities/program';
import { CHROME_MAX_FONT_SCALE, colors, fonts } from '@/shared/config';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { RoundButton } from '@/widgets/session-player';

import { calendarMark, type CalendarMark } from '../model/calendar';

const MARKS = {
  done: { icon: Tick02Icon, label: 'pages.plan.path.done' },
  session: { icon: CircleIcon, label: 'pages.plan.month.session' },
  test: { icon: ClipboardCheckIcon, label: 'pages.plan.testTitle' },
  missed: { icon: MinusSignIcon, label: 'pages.plan.month.missed' },
} as const;

function Mark({ mark }: { mark: CalendarMark }) {
  return (
    <HugeiconsIcon
      icon={MARKS[mark].icon}
      size={mark === 'session' ? 10 : 16}
      color={mark === 'done' || mark === 'test' ? colors.accent : colors.text2}
      strokeWidth={mark === 'test' ? 2 : 3}
    />
  );
}

/** `YYYY-MM` → its first day, and the month n months after it. */
function shift(year: number, month: number, by: number): { year: number; month: number } {
  const date = new Date(year, month + by, 1);
  return { year: date.getFullYear(), month: date.getMonth() };
}

const key = (year: number, month: number, day: number) =>
  `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

/**
 * The plan's month on the page colour: the month large with round arrows, the
 * weekday letters from Monday, today in a filled violet circle, and a violet
 * tick under each day whose session is on record.
 */
export function MonthSheetScreen() {
  const t = useT();
  const language = useLanguage();
  const insets = useSafeAreaInsets();
  const planVersion = usePlanVersion();
  const version = useLogsVersion();
  const today = todayKey();
  const [ty, tm] = today.split('-').map(Number);
  const start = programState().startDate;
  const [sy, sm] = start.split('-').map(Number);
  const nextMonday = addDays(weekStartOf(today), 7);
  const [ey, em] = addDays(nextMonday, 6).split('-').map(Number);
  const [shown, setShown] = useState({ year: ty, month: tm - 1 });
  const first = { year: sy, month: sm - 1 };
  const atStart = shown.year * 12 + shown.month <= first.year * 12 + first.month;
  const atEnd = shown.year * 12 + shown.month >= ey * 12 + em - 1;

  const days = new Date(shown.year, shown.month + 1, 0).getDate();
  // Monday first, as the plan's weeks run.
  const lead = (new Date(shown.year, shown.month, 1).getDay() + 6) % 7;
  const marks = useMemo(() => {
    const weeks = storedWeeks();
    const current = planWeekOf(today);
    const next = planWeekOf(nextMonday);
    const nextCheck = plannedTest(today, current, next);
    const map = new Map<number, CalendarMark>();
    for (let day = 1; day <= days; day++) {
      const date = key(shown.year, shown.month, day);
      const monday = weekStartOf(date);
      const week = monday === current.weekStart ? current : monday === nextMonday ? next : weeks[monday];
      const type = week?.days.find((slot) => slot.date === date)?.type;
      if (type === 'test' && date > today && date !== nextCheck) continue;
      const mark = calendarMark(date, type, start, today, date <= today && planSessionDone(date));
      if (mark != null) map.set(day, mark);
    }
    return map;
    // The stores are mutated in place; their versions are what move.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown.year, shown.month, days, today, start, nextMonday, version, planVersion]);
  const done = [...marks.values()].filter((mark) => mark === 'done').length;

  const title = new Intl.DateTimeFormat(language, {
    month: 'long',
    year: 'numeric',
  }).format(new Date(shown.year, shown.month, 1));
  const letter = new Intl.DateTimeFormat(language, { weekday: 'narrow' });
  const long = new Intl.DateTimeFormat(language, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  // 2 Nov 2026 is a Monday.
  const letters = Array.from({ length: 7 }, (_, i) => letter.format(new Date(2026, 10, 2 + i)));
  const cells: (number | null)[] = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: days }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  const rows = Array.from({ length: cells.length / 7 }, (_, r) => cells.slice(r * 7, r * 7 + 7));

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, 20) + 8 }]}>
      <View style={styles.head}>
        <Text style={styles.title} accessibilityRole="header" maxFontSizeMultiplier={1.7}>
          {title.charAt(0).toLocaleUpperCase(language) + title.slice(1)}
        </Text>
        <View style={styles.arrows}>
          <RoundButton
            icon={ArrowLeft01Icon}
            tone="well"
            size={48}
            label={t('pages.plan.month.prev')}
            disabled={atStart}
            onPress={() => setShown(shift(shown.year, shown.month, -1))}
          />
          <RoundButton
            icon={ArrowRight01Icon}
            tone="well"
            size={48}
            label={t('pages.plan.month.next')}
            disabled={atEnd}
            onPress={() => setShown(shift(shown.year, shown.month, 1))}
          />
        </View>
      </View>

      <View style={styles.rule} />

      <View style={styles.week} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {letters.map((l, i) => (
          <Text key={i} style={styles.letter} maxFontSizeMultiplier={CHROME_MAX_FONT_SCALE}>
            {l}
          </Text>
        ))}
      </View>

      {rows.map((row, r) => (
        <View key={r} style={styles.week}>
          {row.map((day, i) => {
            if (day == null) return <View key={i} style={styles.cell} />;
            const date = key(shown.year, shown.month, day);
            const isToday = date === today;
            const mark = marks.get(day);
            return (
              <View
                key={i}
                style={styles.cell}
                accessible
                accessibilityLabel={long.format(new Date(shown.year, shown.month, day))}
                accessibilityValue={mark == null ? undefined : { text: t(MARKS[mark].label) }}>
                <View style={styles.tile}>
                  <View style={[styles.num, isToday && styles.today]}>
                    <Text
                      style={[styles.date, date > today && styles.future, isToday && styles.todayText]}
                      maxFontSizeMultiplier={CHROME_MAX_FONT_SCALE}>
                      {day}
                    </Text>
                  </View>
                  <View style={styles.mark}>{mark != null && <Mark mark={mark} />}</View>
                </View>
              </View>
            );
          })}
        </View>
      ))}

      <View style={styles.legend}>
        {(Object.keys(MARKS) as CalendarMark[]).map((mark) => (
          <View key={mark} style={styles.legendItem}>
            <View style={styles.mark}><Mark mark={mark} /></View>
            <Text style={styles.legendText}>{t(MARKS[mark].label)}</Text>
          </View>
        ))}
      </View>
      <Text style={styles.foot}>{t('pages.program.blockAllDone', { count: done })}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { backgroundColor: colors.bg },
  content: { paddingHorizontal: 24, paddingTop: 28, gap: 6 },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 8,
  },
  title: {
    ...fonts.bold(32, -0.85),
    color: colors.text,
    flexGrow: 1,
    flexShrink: 1,
  },
  arrows: { flexDirection: 'row', gap: 10 },
  rule: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.separator,
    marginBottom: 8,
  },
  week: { flexDirection: 'row' },
  letter: {
    flex: 1,
    textAlign: 'center',
    ...fonts.medium(15),
    color: colors.text3,
    paddingVertical: 6,
  },
  cell: { flex: 1, alignItems: 'center', paddingVertical: 4 },
  tile: {
    minWidth: 44,
    minHeight: 60,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  num: {
    minWidth: 38,
    minHeight: 38,
    borderRadius: 19,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  today: { backgroundColor: colors.accent },
  date: {
    ...fonts.medium(19),
    color: colors.text,
    fontVariant: ['tabular-nums'],
  },
  future: { color: colors.text3 },
  todayText: { color: colors.onAccent },
  mark: { width: 16, height: 16, alignItems: 'center', justifyContent: 'center' },
  legend: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 20, rowGap: 8, marginTop: 10 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 },
  legendText: { ...fonts.regular(17), color: colors.text2, flexShrink: 1 },
  foot: { ...fonts.regular(17), color: colors.text2, marginTop: 16 },
});
