import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import CalendarCheckIcon from '@hugeicons/core-free-icons/CalendarCheckIcon';
import SunriseIcon from '@hugeicons/core-free-icons/SunriseIcon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { dayNumberFor, logFor, streakThrough, todayKey, useProgramState, useStreak } from '@/entities/program';
import { colors, fonts, target } from '@/shared/config';
import { track } from '@/shared/lib/analytics';
import { useT } from '@/shared/lib/i18n';
import { ReplayMask } from '@/shared/ui/replay-mask';

import { useCareStreakVisible } from '../model/visibility';
import { CARE_GOAL, careWeekFor } from '../model/week';
import { CareSheet } from './care-sheet';

export function CareWeek({ pendingToday = false }: { pendingToday?: boolean }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const visible = useCareStreakVisible();
  const state = useProgramState();
  const streak = useStreak();
  const today = todayKey();
  const summary = useMemo(() => {
    const current = streak.week.some((day) => day.isToday && day.date === today)
      ? streak
      : streakThrough(dayNumberFor(state, today), undefined, true);
    return careWeekFor(today, state.startDate, logFor, current, pendingToday);
  }, [today, state, streak, pendingToday]);
  const days = t('careWeek.days', { count: summary.done });
  const goal = t('careWeek.goal', { goal: CARE_GOAL });
  const showRun = visible && summary.current > 0;

  return (
    <ReplayMask>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={[days, goal, showRun ? t('careWeek.streak', { count: summary.current }) : null].filter(Boolean).join('. ')}
        accessibilityHint={t('careWeek.open')}
        onPress={() => {
          void Haptics.selectionAsync();
          track('streak_sheet_opened');
          setOpen(true);
        }}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
        <View style={styles.row}>
          <Text style={styles.title}>{days}</Text>
          <View style={styles.chip}>
            <HugeiconsIcon icon={showRun ? SunriseIcon : CalendarCheckIcon} color={colors.accent} size={20} strokeWidth={2} />
            {showRun && <Text style={styles.run}>{t('streakSheet.inARow', { count: summary.current })}</Text>}
            <HugeiconsIcon icon={ArrowRight01Icon} color={colors.accent} size={16} strokeWidth={2} />
          </View>
        </View>
        <View style={styles.row}>
          <Text style={styles.goal}>{goal}</Text>
          <View style={styles.meter}>
            {Array.from({ length: CARE_GOAL }, (_, index) => (
              <View key={index} style={[styles.step, index < summary.done && styles.filled]} />
            ))}
          </View>
        </View>
      </Pressable>
      <CareSheet open={open} onClose={() => setOpen(false)} summary={summary} />
    </ReplayMask>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: target.min, paddingVertical: 8, gap: 4 },
  pressed: { opacity: 0.6 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', columnGap: 10, rowGap: 5 },
  title: { ...fonts.semibold(19, -0.3), color: colors.text, fontVariant: ['tabular-nums'], maxWidth: '100%' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.accentSoft, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 18, maxWidth: '100%' },
  run: { ...fonts.semibold(17), color: colors.accent, flexShrink: 1 },
  goal: { ...fonts.regular(17), color: colors.text2, maxWidth: '100%' },
  meter: { width: 94, flexDirection: 'row', gap: 4 },
  step: { flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.separator },
  filled: { backgroundColor: colors.accent },
});
