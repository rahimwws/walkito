import { Image, StyleSheet, Text, View } from 'react-native';

import {
  addDays,
  daysBetween,
  exerciseById,
  planDayOn,
  planSessionDone,
  planSettings,
  programState,
  todayKey,
  useWeeklyGoal,
  usualStartMinute,
  type NextSession,
} from '@/entities/program';
import { wakeLabel, wakeMinutes } from '@/entities/notifications';
import { colors, fonts } from '@/shared/config';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { FluentIcon } from '@/shared/ui/fluent-icon';

import { FIRST_WEEK_DAYS, firstWeekLine, planWeek, tomorrowMove, tomorrowPhoto, weekLine } from '../model/tomorrow';
import { TodayCard } from './today-card';

const PHOTO = 72;

/**
 * After today's session: "Week 1: 1 of 3" and tomorrow's session by name, in
 * place of "Nothing else is needed today". The week is the plan's own count
 * (rest days are not in it); tomorrow is its new move, or its first, with the
 * photo, the minutes and the time her reminder comes. Over her first seven
 * days the week is those days (`firstWeekLine`), so a late-week start still
 * reads "Week 1: 1 of 4" rather than a week of one.
 */
export function TomorrowCard({ next }: { next: NextSession | null }) {
  const t = useT();
  const language = useLanguage();
  const goal = useWeeklyGoal();
  const today = todayKey();
  const start = programState().startDate;
  const firstWeek = firstWeekLine(
    daysBetween(start, today) + 1,
    Array.from({ length: FIRST_WEEK_DAYS }, (_, i) => addDays(start, i)),
    (date) => {
      const day = planDayOn(date);
      return day != null && day.type !== 'rest';
    },
    planSessionDone,
  );
  const line = firstWeek ?? weekLine(planWeek(start, today), goal.done, goal.goal);
  const move = next == null ? null : tomorrowMove(next);
  const photo = move == null ? null : tomorrowPhoto(move.id);
  const time = wakeLabel(planSettings().reminderMinutes ?? usualStartMinute() ?? wakeMinutes() + 15, language);
  const when =
    next == null
      ? null
      : next.date === addDays(today, 1)
        ? t('sessionDone.tomorrowAt', { time })
        : t('sessionDone.nextOn', {
            day: new Intl.DateTimeFormat(language, { weekday: 'long' }).format(new Date(next.date + 'T12:00:00')),
          });
  const name =
    next == null
      ? null
      : move == null
        ? t('testday.intro.title')
        : move.isNew
          ? t('home.today.tomorrowNew', { move: exerciseById(move.id).title })
          : exerciseById(move.id).title;
  const minutes = next == null ? null : t('quick.minutes', { count: next.day.minutes });

  return (
    <TodayCard style={styles.card}>
      <View style={styles.week} accessible accessibilityLabel={t('home.today.weekGoal', line)}>
        <Text style={styles.weekText} accessibilityRole="header" maxFontSizeMultiplier={1.5}>
          {t('home.today.weekGoal', line)}
        </Text>
        <View style={styles.dots}>
          {Array.from({ length: line.goal }, (_, i) => (
            <View key={i} style={[styles.dot, i < line.done && styles.dotDone]} />
          ))}
        </View>
      </View>
      {next != null && name != null && (
        <View style={styles.next}>
          {photo != null ? (
            <Image source={photo} style={styles.photo} resizeMode="cover" accessibilityIgnoresInvertColors />
          ) : (
            <View style={[styles.photo, styles.noPhoto]}>
              <FluentIcon name="foot" size={36} />
            </View>
          )}
          <View style={styles.nextText}>
            <Text style={styles.when}>{when}</Text>
            <Text style={styles.name} numberOfLines={2} maxFontSizeMultiplier={1.4}>
              {name}
            </Text>
            <Text style={styles.meta}>{minutes}</Text>
          </View>
        </View>
      )}
    </TodayCard>
  );
}

const styles = StyleSheet.create({
  card: { gap: 16 },
  week: { gap: 10 },
  weekText: { ...fonts.heavy(26, -0.5), color: colors.text, fontVariant: ['tabular-nums'] },
  dots: { flexDirection: 'row', gap: 8 },
  dot: { flex: 1, maxWidth: 48, height: 10, borderRadius: 5, backgroundColor: colors.surface2 },
  dotDone: { backgroundColor: colors.accent },
  next: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  photo: { width: PHOTO, height: PHOTO, borderRadius: 16, borderCurve: 'continuous', backgroundColor: colors.surface2 },
  noPhoto: { alignItems: 'center', justifyContent: 'center' },
  nextText: { flex: 1, gap: 2 },
  when: { ...fonts.medium(17), color: colors.text3 },
  name: { ...fonts.bold(19), color: colors.text },
  meta: { ...fonts.medium(17), color: colors.text2 },
});
