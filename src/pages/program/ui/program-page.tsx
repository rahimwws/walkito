import { getPerson, usePerson } from '@/entities/programme';
import Calendar03Icon from '@hugeicons/core-free-icons/Calendar03Icon';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  LinearTransition,
  ReduceMotion,
  runOnJS,
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useIsFocused, useRouter } from 'expo-router';

import {
  addDays,
  clearRetestRequest,
  completePlanSession,
  exerciseById,
  EXERCISES_BY_ID,
  currentDay,
  firstStepsStatus,
  formatExerciseDose,
  goals as readGoals,
  logFor,
  outcome as readOutcome,
  painOn,
  plannedTest,
  planSessionDone,
  planSettings,
  playlistOf,
  programState,
  dayNumberFor,
  planWeekOf,
  RETEST_MINUTES,
  RETEST_TESTS,
  retestResults,
  sessions,
  storedWeeks,
  toDateKey,
  todayDayNumber,
  todayKey,
  todayPlan,
  twoMinuteVersion,
  useLogsVersion,
  useNextSession,
  usePlanVersion,
  useRetest,
  useRetestRequest,
  useStreak,
  weekPlan,
  type ProgramDay,
  type SessionMinutes,
  planReasonLine,
} from '@/entities/program';
import { useHealthSignals, todayHealthInputs } from '@/entities/health';
import { GOAL_LABEL, goalsInOrder, leadGoal, useStory } from '@/entities/profile';
import { getPerson, usePerson } from '@/entities/programme';
import { formatProtocolDuration, protocolById, protocolSeconds, recommendProtocol } from '@/entities/protocols';
import { askForPlans, lookingAround, useEntitled, useLookingAround } from '@/entities/purchase';
import { requestDayOneStart } from '@/entities/session';
import { DAY_ONE_MINUTES, answerLockedPlanTap, dayOneDone, dayOneRun, interceptProgramme, usePlanSessionsLocked } from '@/features/first-session';
import { noteRoutineFinished } from '@/features/next-session';
import { GentleDay, gentleDayToday, useGentleDay } from '@/features/gentle-day';
import { track } from '@/shared/lib/analytics';
import { colors as tokens, fonts } from '@/shared/config';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { comparisonDate, dayLabel } from '@/shared/lib/plan-checks';
import { clearProgramRequest, PROGRAM_MS, useProgram, useProgramRequest } from '@/shared/lib/program';
import { Action, TabBarEdge, TabStatusEdge } from '@/shared/ui/dawn';

import { RoundButton, SessionView, TITLE_SCALE, TestDayFlow, readPlaylistResume, readResume, type PlaylistStep } from '@/widgets/session-player';

import {
  doneTitle,
  earnedToday,
  outcomeView,
  todayTitle,
  todayVariant,
  upcomingTitle,
  weekPath,
} from '../model/plan-view';
import { asProgramDay } from '../model/week-view';
import { HelpsCard } from './helps-card';
import { PlanPath } from './plan-path';
import { SessionDetail, detailMoves, type SessionDetailProps } from './session-detail';
import { TodayPlanCard, type TodayMove } from './today-plan-card';
import { GUTTER } from './rhythm';
import { WeekPath } from './week-path';

/** How far the list slides under the arriving session. A fraction of the
 * screen, not all of it: the two move together, one leaving slowly and one
 * arriving quickly, which is what reads as depth rather than as a swap. */
const PARALLAX = 0.3;

/**
 * A finished day's cards arrive one after the other, rising a little into
 * place: the day and what it earned at the top, then tomorrow under the goal.
 * Mounted once the session pane is gone, so the rise is what the person sees
 * coming back. Reduce Motion lets them appear where they are.
 */
const DONE_STAGGER_MS = 110;
const DONE_RISE_MS = 360;
const DONE_EASING = Easing.bezier(0.23, 1, 0.32, 1).factory();
const rise = (index: number) =>
  FadeInDown.delay(DONE_STAGGER_MS * index)
    .duration(DONE_RISE_MS)
    .easing(DONE_EASING)
    .reduceMotion(ReduceMotion.System);
/**
 * The goal makes room rather than jumping: when the finished day's card
 * arrives over it, it glides down by its height, as it rises in. Reduce
 * Motion moves it at once.
 */
const SHIFT = LinearTransition.duration(DONE_RISE_MS).easing(DONE_EASING).reduceMotion(ReduceMotion.System);

/**
 * What the session pane is running: a planned session in the player, or the
 * test day in its own flow — taken, or opened again read-only for its results.
 *
 * Two shapes because they finish two ways. A session ends in
 * `completePlanSession`, which this page calls; a test day ends in
 * `finishTestDay`, which the flow calls itself, since only it holds the
 * numbers.
 */
type Running =
  | {
      kind: 'session';
      day: ProgramDay;
      date: string;
      playlist: PlaylistStep[];
      exerciseIds: string[];
      minutes: number;
      /** Shown first, before the player: what the session holds and Start.
       * Null once Start is pressed, and for a start that skips it (an email
       * link, the short version). */
      detail: Pick<SessionDetailProps, 'title' | 'meta' | 'moves' | 'why' | 'startLabel'> | null;
    }
  | { kind: 'test'; review: boolean };

/**
 * The Plan tab: one illustrated horizon at the top, "Your plan" with the
 * month's calendar behind a round button, then the week as a path, day by
 * day in order (`WeekPath`): a tick on each day with a session on record,
 * today filled and open with its moves and Start, the days ahead as empty
 * rings with what they are and how long they take. Under it the goal and the
 * weeks that work towards it (`PlanPath`): this week and next, and the test
 * days where they fall.
 *
 * Once today is done it says so and what the day earned (its minutes, its
 * moves or tests, the run of days), "See results" on a test day, and when the
 * next session opens. Before any session is on record, looking around
 * without buying, today is Day 1: the free two minutes.
 *
 * Two weeks on the path, because two are what the engine can say truthfully
 * (`weekPath`); past them one line says how the weeks after are made. Never
 * a plan length, "week N of M" or an end date.
 *
 * Everything comes from local storage — the weekly plan, adjusted to this
 * morning — so nothing on it ever waits on a network.
 */
export function ProgramPage() {
  const program = useProgram();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  const { width } = useWindowDimensions();
  const t = useT();
  const language = useLanguage();
  const health = useHealthSignals();
  const streak = useStreak();
  const story = useStory();

  const logsVersion = useLogsVersion();
  const planVersion = usePlanVersion();

  const now = Date.now();
  const today = todayKey(now);
  const gentle = useGentleDay();
  const plan = weekPlan(now);
  const goals = readGoals();

  const [minutes, setMinutes] = useState<SessionMinutes>(() => planSettings().defaultMinutes);
  const adjusted = todayPlan(todayHealthInputs(health), minutes, now);
  const doneToday = planSessionDone(today);
  const variant = todayVariant(adjusted, doneToday);
  /** Looking around without buying: every session ahead is locked, and says
   * so with a lock. Today's waits for Day 1 to be behind her (Day 1 is free). */
  const looking = useLookingAround();
  const entitled = useEntitled();
  const legacyLock = usePlanSessionsLocked();
  const person = usePerson();
  const sessionLocked = person ? looking : legacyLock;
  const hasStarted = !!person || dayOneDone();
  const locked = variant === 'test' ? looking && hasStarted : sessionLocked;
  /**
   * When the next session opens — the one answer the dock and Home read too.
   *
   * Subscribed here, on the page, and not only in the button that counts down
   * to it: the hook wakes at midnight, and midnight is when "today" itself
   * moves on. Without it the page sat on yesterday's finished card, whose
   * Start would have started yesterday's session.
   */
  const nextUp = useNextSession();
  /** Today's test results are on file — what "See results" reopens. */
  const tested = useRetest(todayDayNumber(now)) != null;

  const [session, setSession] = useState<Running | null>(null);
  const [run, setRun] = useState(0);
  const blocked = gentle && session != null && !(session.kind === 'test' && session.review);
  useEffect(() => {
    if (!blocked) return;
    program?.closeDetail();
    setSession(null);
  }, [blocked, program]);
  /** A move's sheet, as a native form sheet over the tabs. */
  const openMove = useCallback((id: string) => router.push({ pathname: '/move/[id]', params: { id } }), [router]);

  /**
   * A finished day's cards wait, the first time, for the session pane to be
   * gone: a session is filed as its slide away begins, and a test while its
   * results are still up, so cards mounted then would rise behind the pane,
   * unseen. `session` is dropped once the pane is fully out (`dropHidden`).
   * After that they stay, through a look back at the results, until the day
   * turns over.
   */
  const [doneShown, setDoneShown] = useState(variant === 'done');
  useEffect(() => {
    if (variant !== 'done') setDoneShown(false);
    else if (session == null) setDoneShown(true);
  }, [variant, session]);

  const weekday = (date: string, style: 'short' | 'long' = 'short') => {
    const [y, m, d] = date.split('-').map(Number);
    return new Intl.DateTimeFormat(language, { weekday: style }).format(new Date(y, m - 1, d));
  };

  /** When the last session or test was started — see `dropHidden`. */
  const startedAt = useRef(0);
  /** Where the goal sits in the list, for "See next goal": under the card for
   * today, whether the day is still to do or done. */
  const goalTop = useRef(0);

  const start = useCallback(
    (running: Running) => {
      if (!(running.kind === 'test' && running.review) && interceptProgramme(running.kind === 'test' ? 'test' : 'session')) return;
      if (gentleDayToday() && !(running.kind === 'test' && running.review)) return;
      // Looking around without buying, a session is locked. Day 1 is free
      // while it is ahead: today's Start runs it, any other session raises
      // Home's "Day 1" card. Past it, the plans rise over the plan. A test's results stay
      // readable.
      if (lookingAround() && !(running.kind === 'test' && running.review)) {
        if (running.kind === 'test') {
          askForPlans('test');
          return;
        }
        if (!getPerson() && !dayOneDone()) {
          program?.close();
          // Today's Start is Day 1 itself, played now; the card is only for
          // a session that is not today's.
          if (running.kind === 'session' && running.date === today) {
            requestDayOneStart();
            return;
          }
        }
        answerLockedPlanTap('session');
        return;
      }
      startedAt.current = Date.now();
      if (running.kind === 'session' && dayNumberFor(programState(), running.date) === 2) track('day2_session_started');
      setSession(running);
      setRun((n) => n + 1);
      program?.openDetail();
    },
    [program, today],
  );

  const startToday = useCallback(
    (short = false, withDetail = false) => {
      if (gentleDayToday()) return;
      if (adjusted.type === 'test') {
        // Nobody with no session on record meets the Foot Check as what "today"
        // starts: the two easy minutes come first, from Home.
        if (!getPerson() && !dayOneDone()) {
          program?.close();
          requestDayOneStart();
          return;
        }
        start({ kind: 'test', review: false });
        return;
      }
      const planned = short ? twoMinuteVersion(adjusted) : adjusted;
      const minutesLabel = t('session.minutes', { count: planned.minutes });
      const day = weekday(today, 'long');
      const moves = withDetail
        ? detailMoves(
            t,
            planned.exercises,
            logFor(todayDayNumber(Date.now()))?.exercisesDone ?? [],
            (id) => exerciseById(id).title,
          )
        : null;
      start({
        kind: 'session',
        day: asProgramDay(planned),
        date: today,
        playlist: playlistOf(planned.exercises),
        exerciseIds: planned.exercises.map((e) => e.id),
        minutes: planned.minutes,
        detail:
          moves == null
            ? null
            : {
                title: day.charAt(0).toLocaleUpperCase(language) + day.slice(1),
                meta: t('player.header.meta', {
                  minutes: minutesLabel,
                  moves: t('session.moveCount', { count: moves.length }),
                }),
                moves,
                why: planReasonLine(t, adjusted.reason),
                startLabel: t('player.detail.start', { minutes: minutesLabel }),
              },
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [adjusted, start, today, t, language],
  );

  /** A retest asked for from the day page: today's test, if today has one and
   * it has not been taken — a second run would file a second set of numbers
   * over the first. */
  const requested = useRetestRequest();
  useEffect(() => {
    if (requested == null) return;
    clearRetestRequest();
    if (adjusted.type === 'test' && !doneToday) startToday();
  }, [requested, adjusted.type, doneToday, startToday]);

  /**
   * An email button: open the plan and, for "today", start today's session.
   *
   * A shorter session is two renders, not one: the minutes are set first, and
   * `pendingStart` starts the session on the render that has already rebuilt
   * today's plan at that length — starting in the same pass would start the
   * plan built for the old minutes. A finished day starts nothing; the plan
   * opens on its done card. "test" starts today's test only when today is the
   * test day, the same rule as a retest request.
   */
  const linkRequest = useProgramRequest();
  const [pendingStart, setPendingStart] = useState(false);
  useEffect(() => {
    if (linkRequest == null || program == null) return;
    clearProgramRequest();
    program.open();
    if (linkRequest.kind === 'plan') return;
    // An id the catalogue does not have (a link made for a later build, or a
    // typo in a campaign) still opens the plan, just without a card.
    if (linkRequest.kind === 'exercise') {
      if (EXERCISES_BY_ID[linkRequest.id] != null) openMove(linkRequest.id);
      return;
    }
    if (gentleDayToday()) return;
    if (linkRequest.kind === 'test') {
      if (adjusted.type === 'test' && !doneToday) setPendingStart(true);
      return;
    }
    if (doneToday) return;
    if (linkRequest.minutes != null && adjusted.type !== 'test') setMinutes(linkRequest.minutes);
    setPendingStart(true);
  }, [linkRequest, program, adjusted.type, doneToday, openMove]);
  useEffect(() => {
    if (!pendingStart) return;
    setPendingStart(false);
    startToday();
  }, [pendingStart, startToday]);

  const onScroll = useAnimatedScrollHandler((event) => {
    if (program != null) program.scrollTop.value = event.contentOffset.y;
  });

  const listRef = useAnimatedRef<Animated.ScrollView>();
  /**
   * To a place in the list, through the ref's own instance: Reanimated's
   * `scrollTo` is a worklet and does nothing called from the JS thread.
   */
  const scrollList = (y: number, animated = true) => listRef.current?.scrollTo({ y, animated });

  /**
   * Whatever the pane holds leaves when the pane does — a session or a test.
   *
   * Both stop their own clips and clocks when they are left through their own
   * way out (the player's back arrow, the flow's `onClose`), but the pane can
   * close without asking them: Android's back button closes it straight from
   * the provider, and closing the plan zeroes the detail axis outright. Left
   * mounted there, the test clock ran on behind a closed sheet, and a session
   * kept playing: its clock, its clip, and at every change of move a count-in
   * ticking and buzzing from a screen nobody could see, saving each new move
   * as the place to resume from. Unmounted, the player saves where it really
   * stopped and ends its Lock Screen activity on the way out.
   *
   * Dropped once the pane is fully out rather than as it starts to move, so the
   * slide never shows it blank. Nothing is lost by it — a session is recorded
   * by its own finish and resumes from where it was left, a test saves only
   * when its last figure is confirmed, and every opening mounts a fresh one.
   * Not in the moment after a start, when the pane may be on its way in
   * rather than gone — a start can land just as the last close reaches the
   * bottom. Then it looks again once the pane has had time to arrive.
   */
  const dropHidden = useCallback(() => {
    const wait = startedAt.current + PROGRAM_MS - Date.now();
    if (wait <= 0) {
      setSession(null);
      return;
    }
    setTimeout(() => {
      if ((program?.detail.value ?? 0) < 0.01) setSession(null);
    }, wait);
  }, [program]);
  useAnimatedReaction(
    () => (program?.detail.value ?? 0) < 0.01,
    (gone, was) => {
      if (!gone || was !== false) return;
      runOnJS(dropHidden)();
    },
  );

  const listPane = useAnimatedStyle(() => ({
    transform: [{ translateX: -(program?.detail.value ?? 0) * width * PARALLAX }],
  }));
  const sessionPane = useAnimatedStyle(() => ({
    transform: [{ translateX: (1 - (program?.detail.value ?? 0)) * width }],
  }));

  // ── What the screen says ─────────────────────────────────────────────────
  const outcome = readOutcome();
  const goal = outcome != null ? outcomeView(t, outcome, goals, plan.focus) : null;
  const primaryGoal = story != null && goalsInOrder(story.goals).length > 0
    ? t(GOAL_LABEL[leadGoal(story.goals)])
    : null;
  /**
   * The weeks around this one, for the path. The week before only as stored:
   * a week nobody planned is not rebuilt after the fact. Next week as stored
   * from Sunday evening, and until then as it would be built today, never
   * stored (`planWeekOf`). Keyed on the stores' versions, which are what say
   * they moved, and on the day.
   */
  const lastWeek = useMemo(
    () => storedWeeks()[addDays(plan.weekStart, -7)] ?? null,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [plan.weekStart, planVersion],
  );
  const nextWeek = useMemo(
    () => planWeekOf(addDays(plan.weekStart, 7)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [plan.weekStart, today, planVersion, logsVersion],
  );
  const firstDate = programState().startDate;
  const comparison = comparisonDate(firstDate);
  const nextTest = plannedTest(today, plan, nextWeek);
  const visibleDays = todayDayNumber(now) <= 7
    ? [...(lastWeek?.days ?? []), ...plan.days, ...nextWeek.days]
        .filter((day) => day.date >= firstDate || day.date === today)
        .slice(0, 7)
        .filter((day) => day.type !== 'test' || day.date <= today || day.date === nextTest)
    : plan.days;
  const results = retestResults();
  const firstCheck = results.length === 0;
  const path = weekPath({
    thisWeek: plan,
    lastWeek,
    nextWeek,
    today,
    lastTest: results.length > 0 ? results[results.length - 1].date : null,
    nextTest,
    seatedStart: planSettings().seatedStart === true,
  });
  /**
   * Today's moves as the checklist draws them, ticked from the day log: the
   * ids Home's list ticks and a finished session fills, so the two lists can
   * never disagree about a move. What the session will run, each ticked once
   * done. Only before the session: once the day is done its moves are counted
   * in the tiles on the card that leads it, and listing them again was a
   * second thing to read. A test day has no moves, and a rest day nothing to do.
   */
  const ticked = logFor(todayDayNumber(now))?.exercisesDone ?? [];
  const checklist: TodayMove[] =
    variant === 'session' || variant === 'easy'
      ? adjusted.exercises.map((e) => {
          const exercise = exerciseById(e.id);
          return {
            id: e.id,
            title: exercise.title,
            dose: formatExerciseDose(t, e.id, e.dose),
            timed: e.dose.reps == null,
            done: ticked.includes(e.id),
          };
        })
      : [];

  /** Day 1 is the free two minutes, which a plan tap before any session
   * answers by starting (`start`): never today's planned minutes or kind. */
  const firstSession = !hasStarted && (variant === 'session' || variant === 'easy' || variant === 'test');
  const dayOneSteps = firstSession ? dayOneRun().steps : [];
  const dayOneMoves: TodayMove[] = dayOneSteps.map((step) => ({
    id: step.exerciseId,
    title: exerciseById(step.exerciseId).title,
    dose: formatExerciseDose(t, step.exerciseId, {
      sets: 1,
      holdSec: step.perSide ? step.seconds / 2 : step.seconds,
      perSide: step.perSide,
    }),
    timed: true,
    done: ticked.includes(step.exerciseId),
  }));

  const title = firstSession ? t('home.day1.title')
    : variant === 'test' && firstCheck ? t('pages.plan.firstCheck')
    : todayTitle(t, adjusted, plan.focus, variant);

  // ── A finished day: what it earned ───────────────────────────────────────
  // Read only while the card is up. Never a pain figure: the records' pain
  // is not read, and the streak counts days, not how they felt.
  const finished = variant === 'done' && doneShown;
  const records = sessions();
  const earned = finished
    ? earnedToday(records, today, {
        minutes: adjusted.minutes,
        moves: new Set(ticked).size,
      })
    : null;

  const steps = protocolById('first_steps');
  const morning = gentle ? null : firstStepsStatus(records, today, !doneToday && !entitled && (hasStarted || todayDayNumber(now) > 1));
  const routine = protocolById(
    !entitled ? 'first_steps' : recommendProtocol(
      {
        painToday: painOn(currentDay()),
        checkedInToday: painOn(currentDay()) != null,
        lastRunEndedAt: health.lastRunEndedAt,
        hour: new Date(now).getHours(),
        weekday: new Date(now).getDay(),
      },
      now,
    ),
  );

  const reached = goals.find((g) => g.achievedOn != null && g.achievedOn >= plan.weekStart && g.type === plan.focus);
  const nextGoal = goals.find((g) => g.status === 'active' && g.type !== reached?.type);

  /**
   * The goal and its weeks, under the week. A move tapped on a week opens its
   * preview, as today's moves do.
   */
  const goalBlock =
    goal != null || primaryGoal != null ? (
      <Animated.View
        layout={SHIFT}
        onLayout={(event) => {
          goalTop.current = event.nativeEvent.layout.y;
        }}>
        <PlanPath
          view={goal}
          primaryGoal={primaryGoal}
          comparison={toDateKey(comparison) >= today ? dayLabel(comparison.getTime(), language) : null}
          nodes={path}
          today={today}
          onPreview={openMove}
        />
      </Animated.View>
    ) : null;

  const testBody = firstCheck
    ? t('pages.plan.firstCheckBody', {
        tests: t('pages.program.testCount', { count: RETEST_TESTS }),
        minutes: t('quick.minutes', { count: RETEST_MINUTES }),
      })
    : t('pages.plan.testBody', { count: RETEST_TESTS, minutes: RETEST_MINUTES });
  const tests = [t('pages.program.zoneCalf'), t('pages.program.zoneArch'), t('pages.program.zoneBalance')];
  const resumable = !gentle && (firstSession
    ? readPlaylistResume(dayOneSteps) != null
    : readResume(`plan:${today}`, checklist.map((move) => move.id)) != null);

  const todayContent =
    (!gentle && variant !== 'done') || finished ? (
      <Animated.View key={finished ? 'done' : 'todo'} entering={finished ? rise(0) : undefined}>
        <TodayPlanCard
          variant={firstSession ? 'session' : variant}
          title={variant === 'done' ? (looking && hasStarted ? t('home.today.done') : doneTitle(t, adjusted, plan.focus)) : title}
          minutes={firstSession ? DAY_ONE_MINUTES : adjusted.minutes}
          choice={minutes}
          onChoice={setMinutes}
          moves={firstSession ? dayOneMoves : checklist}
          firstSession={firstSession}
          firstSteps={morning != null ? {
            title: t(steps.titleKey),
            duration: formatProtocolDuration(t, protocolSeconds(steps)),
            status: morning,
            onPress: () => router.push({ pathname: '/routine/[id]', params: { id: steps.id } }),
          } : undefined}
          resumable={resumable}
          onStart={() => {
            if (gentleDayToday()) return;
            if (firstSession) {
              program?.close();
              requestDayOneStart();
            } else startToday();
          }}
          onDetail={!locked && !firstSession && checklist.length > 0 ? () => startToday(false, true) : undefined}
          onShort={() => startToday(true)}
          note={firstSession ? t('home.day1.body') : planReasonLine(t, adjusted.reason)}
          testBody={testBody}
          tests={tests}
          restRoutine={morning != null && routine.id === steps.id ? null : {
            label: t(routine.titleKey),
            onPress: () => {
              program?.close();
              router.push({ pathname: '/routine/[id]', params: { id: routine.id } });
            },
          }}
          nextAt={nextUp != null && !nextUp.open ? nextUp.at : null}
          earned={
            earned == null
              ? null
              : {
                  minutes: earned.minutes,
                  count: adjusted.type === 'test' ? RETEST_TESTS : earned.moves,
                  test: adjusted.type === 'test',
                  streak: streak.current,
                }
          }
          onResults={adjusted.type === 'test' && tested ? () => start({ kind: 'test', review: true }) : undefined}
          onPreview={openMove}
          locked={locked}
        />
      </Animated.View>
    ) : null;

  return (
    <View style={styles.root}>
      <Animated.View style={[styles.pane, listPane]}>
        <Animated.ScrollView
          contentInsetAdjustmentBehavior="never"
          style={{ marginTop: insets.top }}
          ref={listRef}
          onScroll={onScroll}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.list}>
          <View style={styles.header}>
            <Text style={styles.title} accessibilityRole="header" maxFontSizeMultiplier={1.6}>
              {t('pages.plan.title')}
            </Text>
            <RoundButton
              icon={Calendar03Icon}
              label={t('pages.plan.monthA11y')}
              size={48}
              tone="well"
              onPress={() => router.push('/sheet/plan-month')}
            />
          </View>

          <View style={styles.path}>
            <WeekPath
              days={visibleDays}
              today={today}
              titleOf={(day) => day.type === 'test' && firstCheck
                ? t('pages.plan.firstCheck')
                : upcomingTitle(t, day.type, day.date >= nextWeek.weekStart ? nextWeek.focus : plan.focus)}
              done={planSessionDone}
              testBody={testBody}
              locked={looking}
              onPreview={openMove}
              todaySlot={gentle ? (
                <View style={styles.care}>
                  <GentleDay />
                  {todayContent}
                </View>
              ) : todayContent}
            />
          </View>

          {goalBlock}

          {/* What the moves cannot do on their own: shoes, load, time. */}
          <HelpsCard goals={goals} />

          {reached != null && nextGoal != null && (
            <View style={styles.reached}>
              <Text style={styles.reachedText} maxFontSizeMultiplier={TITLE_SCALE}>
                {t('pages.plan.reached', {
                  goal: t(`pages.week.goal.${reached.type}`),
                  next: t(`pages.week.goal.${nextGoal.type}`).toLocaleLowerCase(language),
                })}
              </Text>
              <Action label={t('pages.plan.seeNextGoal')} onPress={() => scrollList(goalTop.current - 10)} />
            </View>
          )}
        </Animated.ScrollView>
        <TabStatusEdge offset={program?.scrollTop} title={t('pages.plan.title')} />
        <TabBarEdge />
      </Animated.View>

      {/* The player sits under the status bar on the pane's inset; the test
          day keeps its own insets and paints its own page, so it gets the
          pane bare. */}
      <Animated.View
        style={[
          styles.pane,
          {
            backgroundColor: session?.kind === 'session' ? tokens.surface : tokens.bg,
            paddingTop:
              session?.kind === 'test' || (session?.kind === 'session' && session.detail != null) ? 0 : insets.top,
          },
          sessionPane,
        ]}>
        {!blocked && session?.kind === 'session' && session.detail != null && (
          <SessionDetail
            {...session.detail}
            minutes={session.minutes}
            onBack={() => program?.closeDetail()}
            onPreview={openMove}
            onStart={() => {
              if (gentleDayToday()) return;
              setSession({ ...session, detail: null });
              setRun((n) => n + 1);
            }}
          />
        )}
        {!blocked && session?.kind === 'session' && session.detail == null && (
          <SessionView
            key={run}
            day={session.day}
            playlist={session.playlist}
            // A plan session is what the next ones are tuned from, so it is
            // the one that asks how it went.
            feedback
            // Under the day's date, not its list of moves: a pain check or
            // "Can't do this" plans today again, and the place she left is
            // still hers.
            resumeKey={`plan:${session.date}`}
            onBack={() => program?.closeDetail()}
            onComplete={({ skipped }) => {
              // The one way a plan session ends: the session list, the day
              // log and the sync, together. It never re-plans today — this
              // page used to rebuild the week here, and that is what turned a
              // finished test into "Recovery · Done".
              const saved = completePlanSession({
                date: session.date,
                source: 'plan',
                minutes: skipped.length === 0
                  ? session.minutes
                  : Math.max(1, Math.round(session.playlist.reduce((sum, move) => sum + (skipped.includes(move.exerciseId) ? 0 : move.seconds), 0) / 60)),
                exerciseIds: session.exerciseIds,
                skippedIds: skipped,
              });
              if (saved && !skipped.length) noteRoutineFinished(undefined, session.date);
            }}
            onFinish={() => program?.closeDetail()}
          />
        )}
        {!blocked && session?.kind === 'test' && (
          // The flow finishes the test day itself (`finishTestDay`) and paints
          // its own page, so the pane only has to hold it.
          <TestDayFlow
            key={run}
            review={session.review}
            onClose={() => program?.closeDetail()}
            // Back to the top underneath, where the finished day's card now has
            // the test taken and what it earned: the first thing to see on the
            // way out.
            onSaved={() => scrollList(0, false)}
          />
        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  pane: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  list: { paddingBottom: 16 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: GUTTER,
    paddingTop: 8,
    paddingBottom: 22,
  },
  title: {
    flex: 1,
    ...fonts.bold(32, -0.85),
    color: tokens.text,
  },
  path: {
    paddingHorizontal: GUTTER,
  },
  care: { gap: 20, paddingTop: 8, paddingBottom: 16 },
  reached: {
    marginHorizontal: GUTTER,
    paddingVertical: 24,
    gap: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: tokens.separator,
  },
  reachedText: {
    ...fonts.semibold(19),
    color: tokens.text,
  },
});
