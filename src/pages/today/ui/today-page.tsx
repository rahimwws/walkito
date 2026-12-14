import UserIcon from '@hugeicons/core-free-icons/UserIcon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useIsFocused, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RemindersOffBanner, wakeLabel, wakeMinutes } from '@/entities/notifications';
import { firstName, useProfileName } from '@/entities/profile';
import { exerciseById, sessions, todayKey, useLogsVersion, useNextSession } from '@/entities/program';
import { protocolById } from '@/entities/protocols';
import { useAccessLapsed, useEntitled, usePaywallSkipped, useLookingAround } from '@/entities/purchase';
import { takeDayOneStart, useDayOneStartRequested } from '@/entities/session';
import { DAY_ONE_MINUTES, dayOneRun, type DayOneRun } from '@/features/first-session';
import { FollowSheet, useFollowOffer } from '@/features/follow';
import { CHROME_MAX_FONT_SCALE, colors, fonts, space, target } from '@/shared/config';
import { track } from '@/shared/lib/analytics';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { requestProgram, usePlanOver, useProgram } from '@/shared/lib/program';
import { useTabBarClearance } from '@/shared/lib/tab-bar';
import { useColorScheme } from '@/shared/lib/theme';
import { NavGlass } from '@/shared/ui/glass';
import { useSplashRevealed } from '@/shared/ui/splash';
import { DayOneSession } from '@/widgets/day-one-session';
import { readPlaylistResume } from '@/widgets/session-player';

import { heroOf } from '../model/hero';
import { planKind } from '../model/plan-kind';
import { useTodayWork } from '../model/today-work';
import { useOpenRoutine } from '../model/use-open-routine';
import { useWeekOfferDismissed } from '../model/week-offer';
import { CheckIn } from './check-in';
import { HeroCard } from './hero-card';
import { PassEndingRow } from './pass-ending-row';
import { RoutineGrid } from './routine-grid';
import { TomorrowCard } from './tomorrow-card';
import { WeekOfferCard } from './week-offer-card';

/** Home settles, and "You're in" finishes leaving, before the first session's sheet comes up. */
const DAY_ONE_START_MS = 650;

/** The first-steps routine, finished today: a library session of that routine on today's date. */
function firstStepsDoneToday(): boolean {
  const today = todayKey();
  return sessions().some((record) => record.date === today && record.routineId === 'first_steps');
}

/** Any session finished today: the free first one counts. */
function sessionDoneToday(): boolean {
  const today = todayKey();
  return sessions().some((record) => record.date === today);
}

/**
 * Today, as Pliability's Home: the day's name, one card with one Start (or
 * Continue), and what follows it quietly. No scene, no floating button, no
 * tour or card over it and no row of locked tiles: what Start does is decided
 * in one place (`heroOf`), the free first session, the free first-steps
 * morning, or a subscriber's plan session. After the first session, somebody
 * who has not bought sees one dismissible card for the personal week and
 * nothing else that sells.
 */
export function TodayPage() {
  const t = useT();
  const language = useLanguage();
  const router = useRouter();
  const focused = useIsFocused();
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  const program = useProgram();
  const planOver = usePlanOver();
  const revealed = useSplashRevealed();
  const scheme = useColorScheme();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const openRoutine = useOpenRoutine();
  const { morningScore } = useLocalSearchParams<{ morningScore?: string }>();
  useLogsVersion();

  const work = useTodayWork();
  const next = useNextSession();
  const name = firstName(useProfileName());
  const entitled = useEntitled();
  const lapsed = useAccessLapsed();
  const skipped = usePaywallSkipped();
  const looking = useLookingAround();
  const weekOfferGone = useWeekOfferDismissed();
  const [dayOne, setDayOne] = useState<DayOneRun | null>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // The morning push and a link land on the score row.
  useEffect(() => {
    if (morningScore == null || !revealed) return undefined;
    router.setParams({ morningScore: undefined });
    const timer = setTimeout(() => scroll.current?.scrollTo({ y: 260, animated: true }), 500);
    return () => clearTimeout(timer);
  }, [morningScore, revealed, router]);

  // A locked plan tap before Day 1, or "You're in": the two minutes run now.
  const dayOneRequested = useDayOneStartRequested();
  useEffect(() => {
    if (!dayOneRequested || !focused || !revealed || dayOne != null) return undefined;
    const timer = setTimeout(() => {
      if (!takeDayOneStart()) return;
      track('day1_session_started', { via: 'start' });
      setDayOne(dayOneRun());
    }, DAY_ONE_START_MS);
    return () => clearTimeout(timer);
  }, [dayOneRequested, focused, revealed, dayOne]);

  const count = sessions().length;
  const dayOneStarted = dayOne != null;
  const day = todayKey();
  const resumeAt = useMemo(() => {
    if (dayOneStarted || count > 0) return null;
    const run = dayOneRun();
    const place = readPlaylistResume(run.steps.map((step) => step.exerciseId));
    if (place == null) return null;
    const total = run.steps.reduce((sum, step) => sum + step.seconds, 0);
    const done =
      run.steps.slice(0, place.step).reduce((sum, step) => sum + step.seconds, 0) + place.fraction * (run.steps[place.step]?.seconds ?? 0);
    return { step: place.step + 1, total: run.steps.length, minutes: Math.max(1, Math.ceil((total - done) / 60)), run };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dayOneStarted, day, count]);

  const planOff = work.done || work.type === 'rest';
  const firstStepsToday = firstStepsDoneToday();
  const hero = heroOf({ entitled, sessionCount: count, resumable: resumeAt != null, planOff, firstStepsToday, sessionToday: sessionDoneToday() });
  const steps = protocolById('first_steps');
  const run = dayOneRun();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? t('home.greeting.morning') : hour < 18 ? t('home.greeting.afternoon') : t('home.greeting.evening');
  const homeClear = focused && revealed && !planOver && dayOne == null && !(skipped && !entitled && !lapsed && false);
  const follow = useFollowOffer(homeClear && !lapsed);

  const minutes = (count: number) => t('quick.minutes', { count });
  const card = (() => {
    switch (hero) {
      case 'resume':
        return {
          pill: t('firstRun.session.free'),
          title: t('home.day1.resume.title'),
          meta: t('home.day1.resume.meta', { step: resumeAt?.step ?? 1, total: resumeAt?.total ?? 2, minutes: minutes(resumeAt?.minutes ?? 1) }),
          art: run.steps[0].exerciseId,
          action: {
            label: t('firstRun.session.resume'),
            onPress: () => {
              track('day1_session_started', { via: 'resume' });
              if (resumeAt != null) setDayOne(resumeAt.run);
            },
          },
        };
      case 'day1':
        return {
          pill: t('firstRun.session.free'),
          title: t('home.hero.day1Title'),
          meta: t('firstRun.session.meta', { minutes: DAY_ONE_MINUTES, move: exerciseById(run.steps[0].exerciseId).title }),
          art: run.steps[0].exerciseId,
          action: {
            label: t('home.today.startDay1', { minutes: minutes(DAY_ONE_MINUTES) }),
            onPress: () => {
              track('day1_session_started', { via: 'start' });
              setDayOne(dayOneRun());
            },
          },
        };
      case 'plan':
        return {
          pill: t('home.hero.today'),
          title: work.type === 'test' ? t('testday.intro.title') : t('home.hero.planTitle', { count: work.exerciseIds.length }),
          meta: [minutes(work.minutes), work.exerciseIds[0] != null ? exerciseById(work.exerciseIds[0]).title : null].filter(Boolean).join(' · '),
          art: work.exerciseIds[0] ?? null,
          action: {
            label: work.type === 'test' ? t('home.today.startTests') : t('home.today.start', { minutes: minutes(work.minutes) }),
            onPress: () => {
              requestProgram({ kind: work.type === 'test' ? 'test' : 'today' });
              program?.open();
            },
          },
        };
      case 'firstSteps':
        return {
          pill: t('firstRun.session.free'),
          title: t(steps.titleKey),
          meta: t('home.hero.firstStepsMeta', { minutes: minutes(steps.minutes) }),
          art: steps.steps[0].exerciseId,
          action: { label: t('home.today.start', { minutes: minutes(steps.minutes) }), onPress: () => openRoutine('first_steps') },
        };
      case 'done':
        return {
          pill: t('home.hero.today'),
          title: t('home.today.done'),
          meta: entitled ? '' : t('home.hero.tomorrowFree', { time: wakeLabel(wakeMinutes(), language) }),
          art: null,
          action: null,
          doneLine: t('home.hero.doneLine'),
        };
    }
  })();

  return (
    <View style={styles.screen}>
      {focused && mounted && <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />}
      <ScrollView
        ref={scroll}
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: Platform.OS === 'ios' ? 12 : insets.top + 12,
          paddingHorizontal: space.screen,
          paddingBottom: clearance + 28,
          gap: 16,
        }}>
        <View style={styles.bar}>
          <View style={styles.who}>
            <Text style={styles.name} accessibilityRole="header" numberOfLines={2} maxFontSizeMultiplier={1.3}>
              {name.length > 0 ? name : greeting}
            </Text>
            <Text style={styles.sub} maxFontSizeMultiplier={CHROME_MAX_FONT_SCALE}>
              {new Intl.DateTimeFormat(language, { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())}
            </Text>
          </View>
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

        <HeroCard {...card} />

        <RemindersOffBanner />
        <CheckIn />
        {entitled && work.done && hero !== 'day1' && hero !== 'resume' && <TomorrowCard next={next} />}
        {looking && count > 0 && !weekOfferGone && <WeekOfferCard />}
        {entitled && count > 0 && (
          <>
            <Text style={styles.section} accessibilityRole="header">
              {t('home.today.quickTitle')}
            </Text>
            <RoutineGrid kind={planKind()} />
          </>
        )}
        <PassEndingRow seen={focused && revealed} />
      </ScrollView>

      <DayOneSession run={dayOne} onClose={() => setDayOne(null)} />
      <FollowSheet visible={follow.visible} from="auto" onClose={follow.close} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  bar: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  who: { flex: 1, gap: 2 },
  name: { ...fonts.heavy(34, -0.8), color: colors.text },
  sub: { ...fonts.regular(19), color: colors.text2 },
  avatar: { width: target.min, height: target.min, borderRadius: target.min / 2, overflow: 'hidden' },
  avatarHit: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  section: { ...fonts.heavy(24, -0.4), color: colors.text, marginTop: 8 },
  pressed: { opacity: 0.7 },
});
