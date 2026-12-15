import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { StyleSheet, Text, View } from 'react-native';

import { exerciseById, todayDayNumber, useNextSession } from '@/entities/program';
import { dayOneDone } from '@/features/first-session';
import { colors } from '@/shared/config';
import { useLanguage, useT, type Key } from '@/shared/lib/i18n';

import { nextDayOf, weekStrip } from '../../model/next-day';
import { dawnStyles, dawnType } from './look';

export function NextSessionDawn() {
  const t = useT();
  const language = useLanguage();
  const upcoming = useNextSession();
  if (!dayOneDone() || upcoming == null) return <Text style={dawnStyles.soft}>{t('dawnOffer.free.body')}</Text>;
  const next = nextDayOf(upcoming, todayDayNumber(), Date.now());
  if (next == null) return null;
  const date = new Intl.DateTimeFormat(language, { weekday: 'long', month: 'short', day: 'numeric' }).format(upcoming.at);
  const title = next.test ? t('testday.intro.title') : upcoming.day.exercises[0] ? exerciseById(next.clip).title : null;
  const duration = t('quick.minutes', { count: next.minutes });
  return (
    <View style={styles.week}>
      <View style={styles.strip} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {weekStrip(next).map(({ day, done, next: lit }) => (
          <View key={day} style={[styles.day, lit && styles.upcoming]}>
            {done
              ? <HugeiconsIcon icon={Tick02Icon} size={20} strokeWidth={2.5} color={colors.accent} />
              : <Text maxFontSizeMultiplier={1.1} style={[styles.title, lit && styles.dayText]}>{day}</Text>}
          </View>
        ))}
      </View>
      <Text style={dawnStyles.soft}>{[date, duration].join(' · ')}</Text>
      {title != null && <Text style={styles.title}>{title}</Text>}
    </View>
  );
}

const ADAPTS: readonly { title: Key; body: Key }[] = [
  { title: 'dawnOffer.week.flare.title', body: 'dawnOffer.week.flare.body' },
  { title: 'dawnOffer.week.heavy.title', body: 'dawnOffer.week.heavy.body' },
  { title: 'dawnOffer.week.return.title', body: 'dawnOffer.week.return.body' },
  { title: 'dawnOffer.week.checks.title', body: 'offer3.get.checks' },
];

/**
 * What the week is, with the plan and without it. The first four lines are
 * what the plan does today (the rules in `resolveDay`: a flare day, a long
 * day on the feet, a return after five days away, the checks), and the last
 * is what stays free after "Not now" (`lookingAround`): Day 1's two minutes
 * and looking through the plan and the exercises. Nothing here promises a
 * result.
 */
export function WeekDawn() {
  const t = useT();
  return (
    <View>
      <Text accessibilityRole="header" style={dawnStyles.header}>
        {t('dawnOffer.week.title')}
      </Text>
      <View style={styles.list}>
        {ADAPTS.map((item) => (
          <View key={item.title} style={styles.item}>
            <Text style={styles.title}>{t(item.title)}</Text>
            <Text style={dawnStyles.soft}>{t(item.body)}</Text>
          </View>
        ))}
      </View>
      <View style={[dawnStyles.rule, styles.rule]} />
      <View style={styles.item}>
        <Text style={styles.title}>{t('dawnOffer.free.title')}</Text>
        <Text style={dawnStyles.soft}>{t('dawnOffer.free.body')}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  week: { marginTop: 8, gap: 4 },
  strip: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  day: { width: '13%', maxWidth: 42, aspectRatio: 1, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.accentSoft },
  upcoming: { backgroundColor: colors.accent },
  dayText: { color: colors.onAccent },
  list: { gap: 20, marginTop: 16 },
  item: { gap: 3 },
  title: { ...dawnType.bodyStrong, color: colors.text },
  rule: { marginVertical: 24 },
});
