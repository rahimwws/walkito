import UserIcon from '@hugeicons/core-free-icons/UserIcon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedRef, useScrollOffset } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { healthAvailable } from '@/entities/health';
import { useIntake } from '@/entities/profile';
import {
  dateKeyForDay,
  fromDateKey,
  goals as planGoals,
  morningCopy,
  morningHistory,
  painSeries,
  plannedTest,
  programState,
  retestResults,
  sessions,
  todayKey,
  useLogsVersion,
  usePlanVersion,
  useStreak,
  weekAttendance,
} from '@/entities/program';
import { colors, fonts, target } from '@/shared/config';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { TabBarEdge, TabStatusEdge } from '@/shared/ui/dawn';
import { NavGlass } from '@/shared/ui/glass';
import { REPLAY_MASK } from '@/shared/ui/replay-mask';
import { IntroReveal } from '@/shared/ui/splash';
import { TITLE_SCALE } from '@/widgets/session-player';

import { doneDaysIn, monthOf } from '../model/month-days';
import { useDevOnFeetWeek } from '../model/on-feet-dev';
import {
  RANGES,
  RANGE_ORDER,
  adaptationsOf,
  morningProgress,
  strengthTrends,
  type RangeKey,
} from '../model/progress-data';
import { useSeedDemoTrigger } from '../model/seed-demo';
import { weekRecap } from '../model/week-recap';
import { AnkleCard } from './ankle-card';
import { GaitCard, PatternsCard, ShoesCard, hasGaitData } from './body-cards';
import { FootCheckRows } from './foot-check-cards';
import { GoalsList } from './goals-card';
import { GUTTER, Section } from './kit';
import { MonthSheet } from './month-sheet';
import { MorningsCard } from './mornings-card';
import { OnFeetCard } from './on-feet-card';
import { PlanSection } from './plan-section';
import { ShowingUp } from './showing-up';

/**
 * Progress, in Dawn's editorial layout: no boxes, hairlines between groups.
 * First the first steps of the day, the one hero: the check-ins as they were
 * given, or an honest empty state. Then where the start was, how the plan has
 * adapted, the Foot Check reports with the goals and the ankles, showing up
 * with the month's calendar, and the days on foot. Every number on it is one
 * the person logged or measured.
 */
export function ProgressPage() {
  const t = useT();
  const language = useLanguage();
  const scroll = useAnimatedRef<Animated.ScrollView>();
  const offset = useScrollOffset(scroll);
  const intake = useIntake();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const planVersion = usePlanVersion();
  const logsVersion = useLogsVersion();
  useSeedDemoTrigger();
  const devOnFeet = useDevOnFeetWeek();
  const streak = useStreak();

  const [range, setRange] = useState<RangeKey>(RANGE_ORDER[0]);
  const [monthOpen, setMonthOpen] = useState(false);

  const now = Date.now();
  const today = todayKey(now);
  const { days } = RANGES[range];

  const ratings = morningHistory(intake, now);
  const { day } = ratings;
  const { result, comparison, highlight } = morningCopy(ratings, language, t);
  const readings = ratings.readings.map(({ day, value }) => ({ date: dateKeyForDay(day), value }));
  const mornings = morningProgress(painSeries(today, days * 2), today, range, day, ratings.baseline, readings);
  const showDelta = range !== 'week' || (ratings.weekCount >= 3 && ratings.previousCount >= 3);

  const results = retestResults();
  const trends = strengthTrends(results);
  const nextTest = useMemo(
    () => results.length > 0 ? plannedTest(today) : null,
    [results.length, today, planVersion, logsVersion],
  );
  const recap = weekRecap(weekAttendance(now, 1, now));
  const [year, month] = monthOf(today);
  const monthDone = doneDaysIn(year, month, today);
  const adaptations = adaptationsOf(programState());

  return (
    <View style={styles.screen} {...REPLAY_MASK}>
      <Animated.ScrollView
        ref={scroll}
        scrollEventThrottle={16}
        contentInsetAdjustmentBehavior="never"
        style={{ marginTop: insets.top }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}>
        <IntroReveal order={0} fade={false}>
          <View style={styles.header}>
            <Text style={styles.title} accessibilityRole="header" maxFontSizeMultiplier={TITLE_SCALE}>
              {t('tabs.progress')}
            </Text>
            <NavGlass interactive style={styles.avatar}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('home.today.profile')}
                onPress={() => {
                  void Haptics.selectionAsync();
                  router.push('/profile');
                }}
                style={({ pressed }) => [styles.avatarHit, pressed && styles.pressed]}>
                <HugeiconsIcon icon={UserIcon} size={24} color={colors.text} strokeWidth={1.8} />
              </Pressable>
            </NavGlass>
          </View>
        </IntroReveal>

        <IntroReveal order={1}>
          <Section title={t('dawnProgress.firstSteps.title')} first>
            {result != null && <Text style={styles.result}>{result}</Text>}
            {comparison != null && <Text style={styles.comparison}>{comparison}</Text>}
            {highlight != null && <Text style={styles.comparison}>{highlight}</Text>}
            <MorningsCard
              range={range}
              onRange={setRange}
              {...mornings}
              summary={showDelta ? mornings.summary : { ...mornings.summary, delta: null }}
            />
          </Section>
        </IntroReveal>

        <IntroReveal order={2}>
          <PlanSection adaptations={adaptations} />
          <Section title={t('dawnProgress.tests.title')}>
            <FootCheckRows trends={trends} nextTest={nextTest} today={today} />
          </Section>
          <AnkleCard nextTestAt={nextTest != null ? fromDateKey(nextTest).getTime() : null} />
          <GoalsList goals={planGoals()} />
        </IntroReveal>

        <IntroReveal order={3}>
          <Section title={t('dawnProgress.showing.title')}>
            <ShowingUp
              total={sessions().length}
              recap={recap}
              today={today}
              done={monthDone}
              longest={streak.longest}
              onOpen={() => setMonthOpen(true)}
            />
          </Section>
        </IntroReveal>

        <IntroReveal order={4}>
          {(healthAvailable() || (__DEV__ && devOnFeet != null)) && <OnFeetCard />}
          <PatternsCard readings={readings} />
          {hasGaitData() && <GaitCard />}
          <ShoesCard />
        </IntroReveal>
      </Animated.ScrollView>
      <TabStatusEdge offset={offset} title={t('tabs.progress')} />
      <TabBarEdge />

      <MonthSheet
        visible={monthOpen}
        current={streak.current}
        longest={streak.longest}
        onClose={() => setMonthOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  result: { ...fonts.semibold(19), color: colors.text, fontVariant: ['tabular-nums'] },
  comparison: { ...fonts.regular(17), color: colors.text2, fontVariant: ['tabular-nums'] },
  content: { paddingHorizontal: GUTTER, paddingTop: 12, paddingBottom: 16 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 },
  title: { ...fonts.bold(32, -0.85), color: colors.text, flex: 1 },
  avatar: { width: target.min, height: target.min, borderRadius: target.min / 2, overflow: 'hidden' },
  avatarHit: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.7 },
});
