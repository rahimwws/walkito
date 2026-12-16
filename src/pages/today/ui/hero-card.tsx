import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import LockIcon from '@hugeicons/core-free-icons/LockIcon';
import SunriseIcon from '@hugeicons/core-free-icons/SunriseIcon';
import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { dayNumberFor, fromDateKey, logFor, sessions, todayKey, useLogsVersion, useProgramState, weekPlan } from '@/entities/program';
import { careLevel } from '@/features/care-week';
import { colors, fonts } from '@/shared/config';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { Action } from '@/shared/ui/dawn';

import { weekMark, type WeekMark } from '../model/week-mark';

const MARKS: readonly WeekMark[] = ['planned', 'test', 'skipped'];

export function WeekLine() {
  const language = useLanguage();
  const router = useRouter();
  const t = useT();
  const today = todayKey();
  const { width, fontScale } = useWindowDimensions();
  const narrow = language !== 'ru' && (width < 390 || fontScale > 1.2);
  const format = new Intl.DateTimeFormat(language, { weekday: narrow ? 'narrow' : 'short' });
  const state = useProgramState();
  useLogsVersion();
  const records = sessions();
  const logged = new Set(records.map((row) => row.date));
  const planDone = new Set(records.filter((row) => row.source === 'plan' || row.source === 'test').map((row) => row.date));
  const days = weekPlan().days.map(({ date, type }) => {
    const active = date >= state.startDate && date <= today;
    const log = active ? logFor(dayNumberFor(state, date)) : undefined;
    const level = active && logged.has(date) ? 'full' : careLevel(log);
    const done = log?.sessionCompleted === true || planDone.has(date);
    const mark = date < state.startDate ? null : weekMark(type, date < today, done);
    return { date, level, mark };
  });
  const count = days.filter((day) => day.level !== 'none').length;
  const details = days.flatMap(({ date, mark, level }) => {
    const care = level === 'full' ? t('careWeek.session') : level === 'checkin' ? t('careWeek.rating') : null;
    const status = [care, mark == null ? null : t(`home.weekMark.${mark}`)].filter(Boolean).join(', ');
    return status === '' ? [] : [t('home.weekMark.day', { day: fromDateKey(date).getDate(), status })];
  });
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[t('careWeek.days', { count }), ...details].join('. ')}
      accessibilityHint={t('home.today.weekHint')}
      onPress={() => router.navigate('/plan')}
      style={({ pressed }) => [styles.week, pressed && styles.pressed]}>
      <View style={styles.days}>
        {days.map(({ date: key, level, mark }) => {
          const date = fromDateKey(key);
          const now = key === today;
          const label = format.format(date).replace(/\.$/, '');
          return (
            <View key={key} style={styles.day}>
              <Text adjustsFontSizeToFit numberOfLines={1} maxFontSizeMultiplier={1.2} style={[styles.label, now && styles.active]}>
                {language === 'ru' ? label[0].toUpperCase() + label.slice(1) : label}
              </Text>
              <View style={[styles.date, now && styles.current, level === 'full' && styles.filled, level === 'checkin' && styles.rated]}>
                {level === 'full' ? <HugeiconsIcon icon={Tick02Icon} size={21} color={colors.onAccent} strokeWidth={3} />
                  : level === 'checkin' ? <HugeiconsIcon icon={SunriseIcon} size={21} color={colors.accent} strokeWidth={2} /> : (
                  <Text style={[styles.value, now && styles.active]} maxFontSizeMultiplier={1.25}>{date.getDate()}</Text>
                )}
              </View>
              <View style={styles.mark}>{mark != null && <View style={styles[mark]} />}</View>
            </View>
          );
        })}
      </View>
      <View style={styles.legend}>
        {MARKS.filter((mark) => days.some((day) => day.mark === mark)).map((mark) => (
          <View key={mark} style={styles.key}>
            <View style={styles[mark]} />
            <Text style={styles.label}>{t(`home.weekMark.${mark}`)}</Text>
          </View>
        ))}
      </View>
    </Pressable>
  );
}

type HeroProps = {
  pill: string;
  title: string;
  meta: string;
  action: { label: string; onPress: () => void } | null;
  doneLine?: string;
  showRule?: boolean;
  lockedPlan?: string;
};

export function HeroCard({ pill, title, meta, action, doneLine, showRule, lockedPlan }: HeroProps) {
  const router = useRouter();
  const t = useT();
  const { width, fontScale } = useWindowDimensions();
  const compact = fontScale > 1.24 || width < 360;
  return (
    <View style={styles.body}>
      <View style={[styles.row, compact && styles.stack]}>
        <Text style={styles.title} accessibilityRole="header">{title}</Text>
        {action && pill !== t('home.hero.today') && <Text style={styles.access}>{pill}</Text>}
      </View>
      <Text style={styles.meta}>{doneLine ?? meta}</Text>
      {showRule && <Text style={styles.meta}>{t('home.hero.painRule')}</Text>}
      {action != null ? (
        <Action label={action.label} onPress={action.onPress} play style={styles.start} />
      ) : meta !== '' && (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/first-step-time')}
          style={({ pressed }) => [styles.tomorrow, pressed && styles.pressed]}>
          <View style={styles.sun}><HugeiconsIcon icon={SunriseIcon} size={27} color="#853B21" strokeWidth={1.8} /></View>
          <Text style={styles.next}>{meta}</Text>
          <HugeiconsIcon icon={ArrowRight01Icon} size={19} color={colors.text2} strokeWidth={2} />
        </Pressable>
      )}
      {lockedPlan != null && (
        <Pressable
          accessibilityRole="button"
          accessibilityHint={t('home.today.weekHint')}
          onPress={() => router.navigate('/plan')}
          style={({ pressed }) => [styles.locked, pressed && styles.pressed]}>
          <HugeiconsIcon icon={LockIcon} size={18} color={colors.text2} strokeWidth={1.8} />
          <Text style={[styles.meta, styles.lockText]}>{t('home.hero.lockedPlan', { minutes: lockedPlan })}</Text>
          <HugeiconsIcon icon={ArrowRight01Icon} size={18} color={colors.text2} strokeWidth={2} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  week: { paddingTop: 16, paddingBottom: 6, gap: 8 },
  days: { flexDirection: 'row', marginHorizontal: -4 },
  mark: { height: 12, justifyContent: 'center' },
  planned: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.accent },
  test: { width: 9, height: 9, borderWidth: 2, borderColor: colors.accent, transform: [{ rotate: '45deg' }] },
  skipped: { width: 12, height: 2, borderRadius: 1, backgroundColor: colors.text2 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 16, rowGap: 4 },
  key: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  day: { alignItems: 'center', flex: 1, gap: 4 },
  label: { ...fonts.medium(17), color: colors.text2 },
  date: { width: 35, height: 35, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  current: { borderWidth: 1.75, borderColor: colors.accent },
  filled: { backgroundColor: colors.accent },
  rated: { backgroundColor: colors.accentSoft },
  value: { ...fonts.medium(17, -0.3), color: colors.text, fontVariant: ['tabular-nums'] },
  active: { ...fonts.bold(17, -0.2), color: colors.accent },
  row: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  stack: { flexDirection: 'column', alignItems: 'flex-start' },
  body: { gap: 5 },
  title: { ...fonts.bold(29, -0.85), color: colors.text, flexShrink: 1 },
  access: { ...fonts.semibold(17), color: colors.accent, paddingHorizontal: 10, paddingVertical: 5, backgroundColor: colors.accentSoft, borderRadius: 12, overflow: 'hidden' },
  meta: { ...fonts.regular(17, -0.25), color: colors.text2 },
  locked: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6 },
  lockText: { flex: 1 },
  tomorrow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, marginTop: 4, gap: 12 },
  sun: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFE2C9' },
  next: { ...fonts.medium(17, -0.2), color: colors.text, flex: 1 },
  start: { marginTop: 14 },
  pressed: { opacity: 0.6, transform: [{ scale: 0.98 }] },
});
