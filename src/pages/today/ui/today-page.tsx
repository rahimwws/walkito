import UserIcon from '@hugeicons/core-free-icons/UserIcon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useIsFocused, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedRef, useScrollOffset } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RemindersOffBanner, firstStepTimeOfDay, wakeLabel } from '@/entities/notifications';
import { firstName, useIntake, useProfileName } from '@/entities/profile';
import { exerciseById, firstStepsStatus, sessions, todayDayNumber, todayKey, useLogsVersion, useNextSession } from '@/entities/program';
import { protocolById, protocolForSide } from '@/entities/protocols';
import { finishFreeStart, useAccessLapsed, useEntitled, useFreeStart, useLookingAround } from '@/entities/purchase';
import { takeDayOneStart, useDayOneStartRequested } from '@/entities/session';
import { CareWeek } from '@/features/care-week';
import { DAY_ONE_MINUTES, dayOneDone, dayOneRun, planSessionsLocked, type DayOneRun } from '@/features/first-session';
import { FollowSheet, useFollowOffer } from '@/features/follow';
import { GentleDay, gentleDayToday, useGentleDay } from '@/features/gentle-day';
import { CHROME_MAX_FONT_SCALE, colors, fonts, target } from '@/shared/config';
import { track } from '@/shared/lib/analytics';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { requestProgram, usePlanOver, useProgram } from '@/shared/lib/program';
import { useColorScheme } from '@/shared/lib/theme';
import { Landscape, TabBarEdge, TabStatusEdge } from '@/shared/ui/dawn';
import { NavGlass } from '@/shared/ui/glass';
import { REPLAY_MASK } from '@/shared/ui/replay-mask';
import { useSplashRevealed } from '@/shared/ui/splash';
import { DayOneSession } from '@/widgets/day-one-session';
import { acknowledgePainRule, painRulePending, readPlaylistResume, readResume } from '@/widgets/session-player';

import { todayHeading } from '../model/dates';
import { freeStartOf, heroOf } from '../model/hero';
import { planKind } from '../model/plan-kind';
import { useTodayWork } from '../model/today-work';
import { useOpenRoutine } from '../model/use-open-routine';
import { useWeekOfferDismissed } from '../model/week-offer';
import { CheckIn } from './check-in';
import { HeroCard, WeekLine } from './hero-card';
import { PassEndingRow } from './pass-ending-row';
import { RoutineGrid } from './routine-grid';
import { SkipReason } from './skip-reason';
import { TomorrowCard } from './tomorrow-card';
import { TrialReturn } from './trial-return';
import { WeekOfferCard } from './week-offer-card';

/** Home settles, and "You're in" finishes leaving, before the first session's sheet comes up. */
const DAY_ONE_START_MS = 650;

export function TodayPage() {
  const t = useT();
  const language = useLanguage();
  const router = useRouter();
  const focused = useIsFocused();
  const insets = useSafeAreaInsets();
  const program = useProgram();
  const planOver = usePlanOver();
  const revealed = useSplashRevealed();
  const scheme = useColorScheme();
  const scroll = useAnimatedRef<Animated.ScrollView>();
  const offset = useScrollOffset(scroll);
  const openRoutine = useOpenRoutine();
  const { morningScore } = useLocalSearchParams<{ morningScore?: string }>();
  useLogsVersion();

  const work = useTodayWork();
  const gentle = useGentleDay();
  const day = todayKey();
  const next = useNextSession();
  const name = firstName(useProfileName());
  const entitled = useEntitled();
  const lapsed = useAccessLapsed();
  const { width, height } = useWindowDimensions();
  const looking = useLookingAround();
  const freeStart = useFreeStart();
  const weekOfferGone = useWeekOfferDismissed();
  const [dayOne, setDayOne] = useState<DayOneRun | null>(null);
  const playing = useRef(false);
  const closeDayOne = useCallback(() => {
    playing.current = false;
    setDayOne(null);
  }, []);
  useEffect(() => {
    if (gentle) closeDayOne();
  }, [gentle, closeDayOne]);
  const startDayOne = useCallback((run: DayOneRun, via: 'start' | 'resume' | 'request', showRule = false) => {
    const requested = takeDayOneStart();
    if (via === 'request' && !requested) return;
    if (playing.current || gentleDayToday() || dayOneDone() || run.date !== todayKey()) return;
    playing.current = true;
    if (showRule) acknowledgePainRule();
    if (looking) finishFreeStart();
    track('day1_session_started', { via: via === 'resume' ? 'resume' : 'start' });
    setDayOne(run);
  }, [looking]);
  const [paperY, setPaperY] = useState<number | null>(null);
  const [requestedDay, setRequestedDay] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // The morning push and a link land on the score row.
  useEffect(() => {
    if (morningScore == null || !revealed || !focused || paperY == null) return;
    const frame = requestAnimationFrame(() => {
      scroll.current?.scrollTo({ y: Math.max(0, paperY - insets.top - target.min), animated: false });
      setRequestedDay(day);
      router.setParams({ morningScore: undefined });
    });
    return () => cancelAnimationFrame(frame);
  }, [day, focused, insets.top, morningScore, paperY, revealed, router, scroll]);

  // A locked plan tap before Day 1, or "You're in": the two minutes run now.
  const dayOneRequested = useDayOneStartRequested();
  useEffect(() => {
    if (!dayOneRequested || !focused || !revealed || dayOne != null) return undefined;
    if (gentle || morningScore != null || dayOneDone()) {
      takeDayOneStart();
      return;
    }
    const timer = setTimeout(() => startDayOne(dayOneRun(), 'request'), DAY_ONE_START_MS);
    return () => clearTimeout(timer);
  }, [dayOneRequested, focused, revealed, dayOne, gentle, morningScore, startDayOne]);

  const records = sessions();
  const count = dayOneDone() ? records.length : 0;
  const dayOneStarted = dayOne != null;
  const resumeAt = useMemo(() => {
    if (dayOneStarted || count > 0) return null;
    const run = dayOneRun();
    const place = readPlaylistResume(run.steps);
    if (place == null) return null;
    const total = run.steps.reduce((sum, step) => sum + step.seconds, 0);
    const done =
      run.steps.slice(0, place.step).reduce((sum, step) => sum + step.seconds, 0) + place.fraction * (run.steps[place.step]?.seconds ?? 0);
    return { step: place.step + 1, total: run.steps.length, minutes: Math.max(1, Math.ceil((total - done) / 60)), run };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dayOneStarted, day, count]);

  const planOff = work.done || work.type === 'rest';
  const morning = firstStepsStatus(records, day, false);
  const firstStepsToday = morning != null;
  const sessionToday = records.some((record) => record.date === day);
  const resumablePlan = entitled && !planOff && work.type !== 'test' && readResume(`plan:${day}`, work.exerciseIds) != null;
  const hero = heroOf({
    entitled,
    sessionCount: count,
    afterFirstDay: todayDayNumber() > 1 && !(looking && freeStart != null),
    resumable: resumeAt != null,
    planOff,
    firstStepsToday,
    sessionToday,
    afterRating: requestedDay === day,
    planInProgress: resumablePlan,
    testToday: work.type === 'test',
  });
  const handoff = freeStartOf({ hero, looking, gentle, state: freeStart });
  const heroFirst = handoff.start && morningScore == null && requestedDay !== day;
  const artHeight = Math.min(320, Math.round(Math.min(width * 0.76, height * (heroFirst ? 0.27 : 0.35))));
  const steps = protocolForSide(protocolById('first_steps'), useIntake()?.side);
  const showLockedPlan = !handoff.quiet && !planOff && planSessionsLocked(looking, count);
  const showRule = (hero === 'day1' || hero === 'resume' || hero === 'firstSteps') && painRulePending();
  const run = dayOneRun();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? t('home.greeting.morning') : hour < 18 ? t('home.greeting.afternoon') : t('home.greeting.evening');
  const homeClear = focused && revealed && !planOver && dayOne == null;
  const follow = useFollowOffer(homeClear && !handoff.quiet && !lapsed && !gentle && morningScore == null && requestedDay !== day);

  const minutes = (count: number) => t('quick.minutes', { count });
  const card = (() => {
    switch (hero) {
      case 'resume':
        return {
          pill: t('firstRun.session.free'),
          title: t('home.day1.resume.title'),
          meta: t('home.day1.resume.meta', { step: resumeAt?.step ?? 1, total: resumeAt?.total ?? 2, minutes: minutes(resumeAt?.minutes ?? 1) }),
          action: {
            label: t('firstRun.session.resume'),
            onPress: () => {
              if (resumeAt != null) startDayOne(resumeAt.run, 'resume', showRule);
            },
          },
        };
      case 'day1':
        return {
          pill: t('firstRun.session.free'),
          title: handoff.start ? t('home.day1.title') : t('home.hero.day1Title', { minutes: minutes(DAY_ONE_MINUTES) }),
          meta: handoff.start ? t('freeStart.body') : t('firstRun.session.meta', { move: exerciseById(run.steps[0].exerciseId).title }),
          action: {
            label: handoff.start ? t('freeStart.start', { minutes: minutes(DAY_ONE_MINUTES) }) : t('home.day1.start'),
            onPress: () => startDayOne(run, 'start', showRule),
          },
        };
      case 'plan':
        return {
          pill: t('home.hero.today'),
          title: work.type === 'test' ? t('testday.intro.title') : t('home.hero.planTitle', { count: work.exerciseIds.length }),
          meta: [minutes(work.minutes), work.exerciseIds[0] != null ? exerciseById(work.exerciseIds[0]).title : null].filter(Boolean).join(' · '),
          action: {
            label: work.type === 'test'
              ? t('home.today.startTests')
              : resumablePlan
                ? t('firstRun.session.resume')
                : t('home.today.start', { minutes: minutes(work.minutes) }),
            onPress: () => {
              if (gentleDayToday()) return;
              requestProgram({ kind: work.type === 'test' ? 'test' : 'today' });
              program?.open();
            },
          },
        };
      case 'firstSteps':
        return {
          pill: t('firstRun.session.free'),
          title: t(steps.titleKey),
          meta: t('morningCare.optional'),
          action: {
            label: readPlaylistResume(steps.steps) != null
              ? t('firstRun.session.resume')
              : t('home.today.start', { minutes: minutes(steps.minutes) }),
            onPress: () => {
              if (gentleDayToday()) return;
              if (showRule) acknowledgePainRule();
              openRoutine('first_steps', true);
            },
          },
        };
      case 'done': {
        const logged = records.filter((record) => record.date === day);
        const partial = morning != null && !work.done
          ? morning === 'partial'
          : logged.some((record) => record.exercises.some((exercise) => exercise.status === 'skipped'));
        return {
          pill: t('home.hero.today'),
          title: t(partial ? 'sessionDone.progress.label' : firstStepsToday && !work.done ? 'home.hero.morningDone' : 'home.today.done'),
          meta: entitled ? '' : t('home.hero.tomorrowFree', { time: wakeLabel(firstStepTimeOfDay(), language), minutes: minutes(steps.minutes) }),
          action: null,
          doneLine: partial
            ? t('sessionDone.minutes', { count: logged.reduce((sum, record) => sum + record.minutes, 0) })
            : t('home.hero.doneLine'),
        };
      }
    }
  })();
  const session = <HeroCard {...card} showRule={showRule} lockedPlan={showLockedPlan ? minutes(work.minutes) : undefined} />;

  return (
    <View style={styles.screen}>
      {focused && mounted && <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />}
      <Animated.ScrollView
        ref={scroll}
        scrollEventThrottle={16}
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 16 }}>
        <View style={{ minHeight: artHeight, paddingTop: insets.top + 6, paddingBottom: 24 }}>
          <Landscape width={width} height={artHeight} evening={hour >= 17} style={styles.art} />
          <View style={styles.bar}>
          <View style={styles.who} {...REPLAY_MASK}>
            <Text style={styles.sub} maxFontSizeMultiplier={CHROME_MAX_FONT_SCALE}>
              {todayHeading(new Date(), language)}
            </Text>
            <Text style={styles.name} accessibilityRole="header" numberOfLines={2} maxFontSizeMultiplier={1.3}>
              {name.length > 0 ? name : greeting}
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
        </View>

        <View style={styles.paper} onLayout={(event) => setPaperY(event.nativeEvent.layout.y)} {...REPLAY_MASK}>
          {heroFirst ? <View style={styles.handoff}>{session}</View> : <CareWeek />}
          <CheckIn
            key={day}
            gentle={gentle}
            requested={morningScore != null || requestedDay === day}
            onRated={() => setRequestedDay(day)}
          />
          {gentle ? (
            <GentleDay />
          ) : (
            <>
              {!heroFirst && session}
              {entitled && count > 0 && <TrialReturn work={work} />}
              {handoff.ask && homeClear && <SkipReason />}
              {heroFirst && <CareWeek />}
              <RemindersOffBanner />
              {entitled && work.done && hero !== 'day1' && hero !== 'resume' && <TomorrowCard next={next} />}
              {looking && !handoff.quiet && count > 0 && !weekOfferGone && <WeekOfferCard />}
              {entitled && count > 0 && (
                <>
                  <Text style={styles.section} accessibilityRole="header">
                    {t('home.today.quickTitle')}
                  </Text>
                  <RoutineGrid kind={planKind()} hideFirstSteps={hero === 'firstSteps' || firstStepsToday} />
                </>
              )}
              <PassEndingRow seen={focused && revealed} />
            </>
          )}
          <WeekLine />
        </View>
      </Animated.ScrollView>
      <TabStatusEdge offset={offset} title={t('tabs.today')} immersive />
      <TabBarEdge />

      {!gentle && <DayOneSession run={dayOne} onClose={closeDayOne} />}
      <FollowSheet visible={!gentle && !handoff.quiet && follow.visible} from="auto" onClose={follow.close} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  art: { position: 'absolute', top: 0, left: 0 },
  bar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 24, gap: 12 },
  paper: { marginTop: -18, paddingHorizontal: 24, borderTopLeftRadius: 26, borderTopRightRadius: 26, backgroundColor: colors.bg, borderCurve: 'continuous' },
  handoff: { paddingVertical: 20 },
  who: { flex: 1, gap: 2 },
  name: { ...fonts.bold(32, -0.85), color: colors.text },
  sub: { ...fonts.medium(15, -0.2), color: colors.text, opacity: 0.8 },
  avatar: { width: target.min, height: target.min, borderRadius: target.min / 2, overflow: 'hidden' },
  avatarHit: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  section: { ...fonts.bold(22, -0.45), color: colors.text, marginTop: 24, marginBottom: 12 },
  pressed: { opacity: 0.7 },
});
