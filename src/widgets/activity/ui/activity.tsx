import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import UserIcon from '@hugeicons/core-free-icons/UserIcon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, G, Line } from 'react-native-svg';

import { useIntake } from '@/entities/profile';
import { addDays, fromDateKey, libraryPartOf, partLabel, sessions, todayKey, useLogsVersion, weekStartOf, type LibraryPart } from '@/entities/program';
import { dailyFeelings, useFeelings, type Feeling } from '@/entities/relief';
import { colors, derive, fonts } from '@/shared/config';
import { mix } from '@/shared/lib/color';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { FluentIcon, type FluentName } from '@/shared/ui/fluent-icon';
import { BackSquare, SIDE, Square, Wash } from '@/shared/ui/ref-kit';
import { REPLAY_MASK } from '@/shared/ui/replay-mask';

export function AccountBar({ progress = false }: { progress?: boolean }) {
  const router = useRouter();
  const t = useT();
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.bar, { paddingTop: insets.top + 5 }]}>
      <Wash top from={1} start={0.35} />
      <BackSquare onPress={() => progress || !router.canGoBack() ? router.navigate('/') : router.back()} />
      {progress && (
        <Square label={t('common.profile')} onPress={() => router.push('/profile')}>
          <HugeiconsIcon icon={UserIcon} size={20} color={colors.text2} />
        </Square>
      )}
    </View>
  );
}

type Tab = 'activity' | 'settings' | 'help';

export function ActivityTabs({ selected, onSelect }: { selected: Tab; onSelect: (tab: Tab) => void }) {
  const t = useT();
  const tabs = { activity: t('relief.activity'), settings: t('settings.title'), help: t('relief.help') };
  return (
    <View style={s.tabs}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.tabList}>
        {(Object.keys(tabs) as Tab[]).map((tab) => (
          <Pressable key={tab} accessibilityRole="tab" accessibilityState={{ selected: tab === selected }}
            style={[s.tab, tab === selected && s.underline]} onPress={() => onSelect(tab)}>
            <Text style={[s.label, tab === selected && s.on]}>{tabs[tab]}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const level = { worse: 138, same: 76, better: 14 };
type Day = { date: string; feeling: Feeling };

function Week({ days, start, previous = false }: { days: Day[]; start: string; previous?: boolean }) {
  const color = previous ? colors.text3 : colors.accent;
  const values = Array.from({ length: 7 }, (_, i) => days.find((day) => day.date === addDays(start, i))?.feeling);
  return values.map((value, i) => {
    if (value == null) return null;
    const before = values[i - 1];
    const x = 10 + i * 46;
    return (
      <G key={i}>
        {before != null && <Line x1={x - 46} y1={level[before]} x2={x} y2={level[value]} stroke={color} strokeWidth={3} strokeDasharray={previous ? '3 4' : undefined} />}
        <Circle cx={x} cy={level[value]} r={4.5} fill={color} />
      </G>
    );
  });
}

export function Activity({ profile = false }: { profile?: boolean }) {
  const t = useT();
  const language = useLanguage();
  const router = useRouter();
  const intake = useIntake();
  useLogsVersion();
  const history = sessions();
  const last = history.at(-1);
  const entries = useFeelings();
  const [part, select] = useState<LibraryPart | null>(null);
  const parts = new Set(entries.flatMap((entry) => (entry.exercises ?? []).map(libraryPartOf)));
  const all = dailyFeelings(entries.filter((entry) => part == null || entry.exercises?.some((id) => libraryPartOf(id) === part)));
  const monday = weekStartOf(todayKey());
  const previous = addDays(monday, -7);
  const weeks = new Map<string, { yes: number; total: number }>();
  for (const day of all) {
    const key = weekStartOf(day.date);
    const week = weeks.get(key) ?? { yes: 0, total: 0 };
    week.total++;
    if (day.feeling === 'better') week.yes++;
    weeks.set(key, week);
  }
  const best = [...weeks.values()].sort((a, b) => b.yes - a.yes || a.total - b.total)[0];
  const weekday = new Intl.DateTimeFormat(language, { weekday: 'narrow' });
  const first = intake?.morningPain;
  const records: [FluentName, string, string][] = [
    ['trophy', String(history.length), t('relief.sessions')],
    ['timer', String(history.reduce((sum, item) => sum + item.minutes, 0)), t('relief.minutes')],
    ['foot', first == null ? '—' : `${first}/10`, t('relief.first')],
    ['sparkles', best == null ? '—' : `${best.yes}/${best.total}`, t('relief.best')],
  ];
  return (
    <View style={s.content} {...REPLAY_MASK}>
      <Pressable style={s.summary} accessibilityRole="button" onPress={() => router.navigate(profile ? '/progress' : '/profile')}>
        <FluentIcon name="trophy" size={32} />
        <View style={s.grow}>
          <Text style={s.strong}>{t('profile.sessionsDone', { count: history.length })}</Text>
          {last != null && <Text style={s.label}>{t('relief.last', { date: new Intl.DateTimeFormat(language, { day: 'numeric', month: 'short' }).format(fromDateKey(last.date)) })}</Text>}
        </View>
        <HugeiconsIcon icon={ArrowRight01Icon} size={16} color={colors.text2} />
      </Pressable>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.filters}>
        {[null, ...[...parts].filter((p) => p != null)].map((key) => (
          <Pressable key={key ?? 'all'} style={[s.filter, key === part && s.highlight]} accessibilityRole="radio"
            accessibilityState={{ checked: key === part }} onPress={() => select(key)}>
            <Text style={[s.label, key === part && s.on]}>{key == null ? t('relief.lib.all') : partLabel(t, key)}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <View style={s.chart}>
        <Wash from={0} strength={0.18} />
        <View style={s.legend}>
          {[monday, previous].map((start, i) => {
            const counts = weeks.get(start);
            const color = i === 0 ? colors.accent : colors.text2;
            return (
              <View key={start} style={s.grow}>
                <View style={s.key}>
                  <View style={[s.dot, { backgroundColor: color }]} />
                  <Text style={[s.label, { color }]}>{t(i === 0 ? 'home.today.thisWeek' : 'relief.lastWeek')}</Text>
                </View>
                <Text style={[s.count, i === 1 && s.dim]}>{counts == null ? '—' : t('relief.better', counts)}</Text>
              </View>
            );
          })}
        </View>
        <View style={s.plot}>
          {weeks.has(monday) || weeks.has(previous) ? (
            <Svg width="100%" height={152} viewBox="0 0 296 152" preserveAspectRatio="none">
              <Week days={all} start={previous} previous />
              <Week days={all} start={monday} />
            </Svg>
          ) : <Text style={s.label}>{t('relief.none')}</Text>}
        </View>
        <View style={s.days}>
          {Array.from({ length: 7 }, (_, i) => {
            const day = addDays(monday, i);
            const value = all.find((entry) => entry.date === day)?.feeling;
            return <Text style={s.label} key={day} accessibilityLabel={value == null ? day : `${day}, ${t(`relief.rate.${value}`)}`}>{weekday.format(fromDateKey(day))}</Text>;
          })}
        </View>
      </View>
      <Text style={s.title}>{t('relief.records')}</Text>
      <View style={s.grid}>
        {records.map(([icon, number, label]) => (
          <View key={icon} style={s.record}>
            <FluentIcon name={icon} size={24} />
            <View style={s.grow}>
              <Text style={s.strong}>{number}</Text>
              <Text style={s.label}>{label}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  bar: { paddingHorizontal: SIDE, paddingBottom: 12, flexDirection: 'row', justifyContent: 'space-between' },
  tabs: { borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.separator },
  tabList: { paddingHorizontal: SIDE, gap: 18 },
  tab: { minHeight: 44, justifyContent: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  underline: { borderBottomColor: colors.accent },
  label: { ...fonts.regular(17), color: colors.text2, flexShrink: 1 },
  on: { ...fonts.semibold(17), color: colors.accent },
  strong: { ...fonts.semibold(17), color: colors.text },
  grow: { flex: 1, gap: 4 },
  content: { paddingHorizontal: SIDE, paddingTop: 12 },
  summary: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 86, paddingHorizontal: 4 },
  filters: { gap: 4, paddingVertical: 12 },
  filter: { minHeight: 38, borderRadius: 16, paddingHorizontal: 16, justifyContent: 'center' },
  highlight: { backgroundColor: colors.accentSoft },
  chart: { paddingHorizontal: 22, paddingVertical: 14, borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.separator, overflow: 'hidden', marginTop: 4 },
  legend: { flexDirection: 'row', gap: 12 },
  key: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 9, height: 9, borderRadius: 5 },
  count: { ...fonts.semibold(21), color: colors.text },
  dim: { color: colors.text2 },
  plot: { height: 152, justifyContent: 'center', alignItems: 'center', marginTop: 6 },
  days: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4 },
  title: { ...fonts.semibold(19), color: colors.text, marginVertical: 16 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  record: { width: '48.5%', minHeight: 68, paddingVertical: 10, paddingHorizontal: 10, flexDirection: 'row', gap: 8, alignItems: 'center',
    borderRadius: 16, backgroundColor: derive(colors.accentSoft, (hex, scheme) => mix(hex, scheme === 'light' ? '#FFFFFF' : '#000000', 0.45)) },
});
