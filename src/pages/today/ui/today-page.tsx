import PlayIcon from "@hugeicons/core-free-icons/PlayIcon";
import SquareLock02Icon from "@hugeicons/core-free-icons/SquareLock02Icon";
import UserIcon from "@hugeicons/core-free-icons/UserIcon";
import { HugeiconsIcon } from "@hugeicons/react-native";
import * as Haptics from "expo-haptics";
import { useIsFocused, useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useMemo, useRef, useState, type ComponentRef } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useHealthSignals } from "@/entities/health";
import { RemindersOffBanner } from "@/entities/notifications";
import { firstName, useProfileName } from "@/entities/profile";
import {
  currentDay,
  sessions,
  toDateKey,
  todayKey,
  useNextSession,
} from "@/entities/program";
import {
  useAccessLapsed,
  useEntitled,
  useLookingAround,
  usePaywallSkipped,
  useWelcomeOwed,
} from "@/entities/purchase";
import { takeDayOneStart, useDayOneStartRequested, useHomeTourState } from "@/entities/session";
import { FollowSheet, useFollowOffer } from "@/features/follow";
import {
  DAY_ONE_MINUTES,
  HomeTour,
  dayOneRun,
  usePlanSessionsLocked,
  type DayOneRun,
} from "@/features/home-tour";
import {
  CHROME_MAX_FONT_SCALE,
  colors,
  derive,
  fonts,
  space,
  target,
} from "@/shared/config";
import { track } from "@/shared/lib/analytics";
import { useT } from "@/shared/lib/i18n";
import { requestProgram, usePlanOver, useProgram } from "@/shared/lib/program";
import {
  measureSpotlight,
  useSpotlightAnchor,
  useSpotlightScroller,
} from "@/shared/lib/spotlight";
import { useTabBarClearance } from "@/shared/lib/tab-bar";
import { useColorScheme } from "@/shared/lib/theme";
import { NavGlass } from "@/shared/ui/glass";
import { useSplashRevealed } from "@/shared/ui/splash";
import { readPlaylistResume } from "@/widgets/session-player";

import { planKind } from "../model/plan-kind";
import { useTodayWork } from "../model/today-work";
import { useOpenRoutine, useRoutineLocked } from "../model/use-open-routine";
import { CheckIn } from "./check-in";
import { DateStrip } from "./date-strip";
import { DayOneResume } from "./day-one-resume";
import { DayOneSession } from "./day-one-session";
import { HeaderScene, scenePalette, sceneTime } from "./header-scene";
import { PassEndingRow } from "./pass-ending-row";
import { RoutineCard } from "./routine-card";
import { RoutineGrid } from "./routine-grid";
import { SessionCard } from "./session-card";
import { TodayMascot } from "./today-mascot";
import { TomorrowCard } from "./tomorrow-card";
import { ThisWeekCard, YourWeekCard } from "./week-card";

/** The scene's height under the status bar. */
const SCENE = 320;
/** Where the mascot's feet are, up from the scene's foot: on the near hill or the desk. */
const FEET_UP = 44;
const FAB = 64;
/** The page lays out before it scrolls to the score row. */
const MORNING_SCORE_SCROLL_MS = 500;
/** Home settles, and "You're in" finishes leaving, before the first session's sheet comes up. */
const DAY_ONE_START_MS = 650;

/**
 * Today, copied from BitePal's home (#97, #99, #98): a flat illustrated scene
 * with her name and the day of the plan, "Today" with the week strip, then a
 * stack of white cards, each a grey label, a big number and a round action,
 * and the floating round Start over the corner.
 *
 * Start opens today's session where it always ran, on the Plan tab: the same
 * request an email link makes (`requestProgram`), so the player, the done
 * screen and the records are the Plan's own.
 */
export function TodayPage() {
  const t = useT();
  const router = useRouter();
  const focused = useIsFocused();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const clearance = useTabBarClearance();
  const program = useProgram();
  const planOver = usePlanOver();
  const revealed = useSplashRevealed();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  useSpotlightScroller((y) => scroll.current?.scrollTo({ y, animated: true }));
  const overviewAnchor = useSpotlightAnchor("home.overview");
  const checkAnchor = useSpotlightAnchor("home.pain");
  const startAnchor = useSpotlightAnchor("dock.start");

  // `?morningScore`: the first-step push, or a link, lands on the score row
  // (Home's check-in card) rather than the top of the page.
  const { morningScore } = useLocalSearchParams<{ morningScore?: string }>();
  const scrolled = useRef(0);
  useEffect(() => {
    if (morningScore == null || !revealed) return undefined;
    router.setParams({ morningScore: undefined });
    const timer = setTimeout(() => {
      void measureSpotlight("home.pain").then((rect) => {
        if (rect != null) scroll.current?.scrollTo({ y: Math.max(0, scrolled.current + rect.y - insets.top - 96), animated: true });
      });
    }, MORNING_SCORE_SCROLL_MS);
    return () => clearTimeout(timer);
    // Keyed on the request alone.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [morningScore, revealed]);

  const work = useTodayWork();
  const next = useNextSession();
  const health = useHealthSignals();
  const openRoutine = useOpenRoutine();
  const kind = planKind();
  const name = firstName(useProfileName());
  const ranToday =
    kind === "runner" &&
    health.lastRunEndedAt != null &&
    toDateKey(new Date(health.lastRunEndedAt)) === todayKey();

  // The root layout's StatusBar mounts after this screen on a cold start, and
  // the last one mounted wins: Today's waits a render so it is on top.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  /** The scene has scrolled out from under the status bar. */
  const [pastScene, setPastScene] = useState(false);

  /** The day-one session the "Day 1" card started, playing in its sheet. */
  const [dayOne, setDayOne] = useState<DayOneRun | null>(null);
  const tourState = useHomeTourState();
  // "You're in"'s button, or the plan's start with no session on record: the
  // two minutes run now, once Home is in front and "You're in" has gone.
  const dayOneRequested = useDayOneStartRequested();
  // "You're in" is about to rise over Home: the card waits for it.
  const welcomeOwed = useWelcomeOwed();
  useEffect(() => {
    if (!dayOneRequested || !focused || !revealed || dayOne != null) return undefined;
    const timer = setTimeout(() => {
      if (!takeDayOneStart()) return;
      track("day1_session_started", { via: "start" });
      setDayOne(dayOneRun());
    }, DAY_ONE_START_MS);
    return () => clearTimeout(timer);
  }, [dayOneRequested, focused, revealed, dayOne]);
  // A Day 1 left half-done: where it was, for the "Continue Day 1" row. Read
  // again each time its sheet opens or closes, which is when the place moves.
  const dayOneStarted = dayOne != null;
  const day = todayKey();
  const resumeAt = useMemo(() => {
    if (dayOneStarted || sessions().length > 0) return null;
    const run = dayOneRun();
    const place = readPlaylistResume(run.steps.map((step) => step.exerciseId));
    if (place == null) return null;
    const total = run.steps.reduce((sum, step) => sum + step.seconds, 0);
    const done =
      run.steps.slice(0, place.step).reduce((sum, step) => sum + step.seconds, 0) +
      place.fraction * (run.steps[place.step]?.seconds ?? 0);
    return {
      step: place.step + 1,
      total: run.steps.length,
      progress: total > 0 ? done / total : 0,
      minutes: Math.max(1, Math.ceil((total - done) / 60)),
      run,
    };
  }, [dayOneStarted, day]);
  const skipped = usePaywallSkipped();
  const entitled = useEntitled();
  const lapsed = useAccessLapsed();
  /** Looking around without buying: nothing of a customer's rises. */
  const walled = skipped && !entitled && !lapsed;
  const homeClear =
    focused &&
    revealed &&
    !planOver &&
    !walled &&
    tourState !== "armed" &&
    dayOne == null;
  const follow = useFollowOffer(homeClear && !lapsed);

  const extra = work.done || work.type === "rest";
  const looking = useLookingAround();
  // Looking around, nothing on record, today's session: Start runs Day 1
  // itself (the plan's Start does the same), so it says so.
  const dayOneNext =
    looking && !extra && work.type !== "test" && sessions().length === 0;
  const dayOneCard = useMemo(
    () => (dayOneNext ? { minutes: DAY_ONE_MINUTES, moves: dayOneRun().steps.map((s) => ({ exerciseId: s.exerciseId, seconds: s.seconds })) } : undefined),
    [dayOneNext],
  );
  const startLabel = extra
    ? t("home.today.extra", { minutes: t("quick.minutes", { count: 2 }) })
    : work.type === "test"
      ? t("home.today.startTests")
      : dayOneNext
        ? t("home.today.startDay1", {
            minutes: t("quick.minutes", { count: DAY_ONE_MINUTES }),
          })
        : t("home.today.start", {
            minutes: t("quick.minutes", { count: work.minutes }),
          });
  const extraRoutine = kind === "runner" ? "pre_run" : "at_work";
  /** Looking around without buying, past Day 1 (a test from the start), or a
   * routine closed to her: Start carries a lock and answers with the plans.
   * Day 1, while it is ahead, is free and carries none. */
  const sessionLocked = usePlanSessionsLocked();
  const routineLocked = useRoutineLocked();
  const startLocked = extra
    ? routineLocked(extraRoutine)
    : work.type === "test"
      ? looking
      : sessionLocked;
  const startA11y = startLocked
    ? `${startLabel}, ${t("quick.locked")}`
    : startLabel;
  const onStart = extra
    ? () => openRoutine(extraRoutine)
    : () => {
        requestProgram({ kind: work.type === "test" ? "test" : "today" });
        program?.open();
      };

  const hour = new Date().getHours();
  const time = sceneTime(hour);
  const scheme = useColorScheme();
  const palette = scenePalette(time, scheme);
  const greeting =
    hour < 12
      ? t("home.greeting.morning")
      : hour < 18
        ? t("home.greeting.afternoon")
        : t("home.greeting.evening");
  // iOS lays the tab's content out under the status bar; the scene reaches up
  // behind it, so it starts that far above the content.
  const top = Platform.OS === "ios" ? 0 : insets.top;

  return (
    <View style={styles.screen}>
      {focused && mounted && (
        <StatusBar
          style={
            (pastScene ? scheme === "dark" : palette.dark) ? "light" : "dark"
          }
        />
      )}
      <ScrollView
        ref={scroll}
        onScroll={(event) => {
          scrolled.current = event.nativeEvent.contentOffset.y;
          setPastScene(event.nativeEvent.contentOffset.y > SCENE - 28);
        }}
        scrollEventThrottle={32}
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: top,
          paddingHorizontal: space.screen,
          paddingBottom: clearance + FAB + 28,
        }}
      >
        <View
          style={[
            styles.scene,
            { height: SCENE + insets.top, marginTop: -insets.top - top },
          ]}
        >
          <HeaderScene
            kind={kind}
            time={time}
            width={width}
            height={SCENE + insets.top}
          />
          <TodayMascot
            time={time}
            done={work.done}
            rest={work.type === "rest"}
            size={Math.min(210, Math.round(width * 0.52))}
            ground={SCENE + insets.top - FEET_UP}
            active={focused}
          />
          <View style={[styles.sceneBar, { top: insets.top + 12 }]}>
            <View style={styles.who}>
              <Text
                style={[styles.name, { color: palette.ink }]}
                accessibilityRole="header"
                numberOfLines={2}
                maxFontSizeMultiplier={1.3}
              >
                {name.length > 0 ? name : greeting}
              </Text>
              <View style={styles.dayPill}>
                <Text
                  style={styles.dayText}
                  maxFontSizeMultiplier={CHROME_MAX_FONT_SCALE}
                >
                  {t("home.today.dayN", { count: currentDay() })}
                </Text>
              </View>
            </View>
            <NavGlass interactive style={styles.avatar}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t("home.today.profile")}
                onPress={() => {
                  void Haptics.selectionAsync();
                  router.push("/profile");
                }}
                style={({ pressed }) => [
                  styles.avatarHit,
                  pressed && styles.pressed,
                ]}
              >
                <HugeiconsIcon
                  icon={UserIcon}
                  size={24}
                  color={colors.text}
                  strokeWidth={1.8}
                />
              </Pressable>
            </NavGlass>
          </View>
        </View>

        <View style={styles.sheet}>
          <Text
            style={styles.title}
            accessibilityRole="header"
            maxFontSizeMultiplier={2}
          >
            {t("tabs.today")}
          </Text>
          <DateStrip />

          {resumeAt != null && !work.done && (
            <DayOneResume
              step={resumeAt.step}
              total={resumeAt.total}
              progress={resumeAt.progress}
              minutes={resumeAt.minutes}
              onResume={() => {
                track("day1_session_started", { via: "resume" });
                setDayOne(resumeAt.run);
              }}
            />
          )}

          <View ref={overviewAnchor} collapsable={false} style={styles.first}>
            <SessionCard
              work={work}
              kind={kind}
              ranToday={ranToday}
              startLabel={startA11y}
              locked={startLocked}
              onStart={onStart}
              dayOne={dayOneCard}
              onWhy={() => router.push("/why")}
            />
          </View>

          {work.done && <TomorrowCard next={next} />}

          <RemindersOffBanner />

          <View ref={checkAnchor} collapsable={false}>
            <CheckIn />
          </View>

          <RoutineCard kind={kind} ranToday={ranToday} />
          <YourWeekCard />
          <ThisWeekCard onOpenPlan={() => program?.open()} />

          <Text style={styles.section} accessibilityRole="header">
            {t("home.today.quickTitle")}
          </Text>
          <RoutineGrid kind={kind} />

          <PassEndingRow seen={focused && revealed} />
        </View>
      </ScrollView>

      {/* BitePal's floating round button (#97): today's Start, on the glass
          of the navigation layer. */}
      <View
        ref={startAnchor}
        collapsable={false}
        style={[styles.fab, { bottom: clearance + 10 }]}
      >
        <NavGlass interactive tint={colors.ink} style={styles.fabCircle}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={startA11y}
            onPress={() => {
              void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onStart();
            }}
            style={({ pressed }) => [styles.fabHit, pressed && styles.pressed]}
          >
            <HugeiconsIcon
              icon={startLocked ? SquareLock02Icon : PlayIcon}
              size={30}
              color={colors.onInk}
              strokeWidth={2.2}
            />
          </Pressable>
        </NavGlass>
      </View>

      {/* The first run, after the purchase or the skip: the "Day 1" card and
          then the tour, over Today while it is in front. */}
      <HomeTour
        visible={focused && revealed && !planOver && !dayOneRequested && !welcomeOwed}
        sessionOpen={dayOne != null}
        onStartDayOne={setDayOne}
      />
      <DayOneSession run={dayOne} onClose={() => setDayOne(null)} />

      <FollowSheet
        visible={follow.visible}
        from="auto"
        onClose={follow.close}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scene: { marginHorizontal: -space.screen, overflow: "hidden" },
  sceneBar: {
    position: "absolute",
    left: space.screen,
    right: space.screen,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  who: { flex: 1, alignItems: "flex-start", gap: 6 },
  name: fonts.heavy(34, -0.8),
  dayPill: {
    minHeight: 32,
    justifyContent: "center",
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: derive(colors.surface, (hex) => hex + "D1"),
  },
  dayText: { ...fonts.heavy(17), color: colors.text },
  avatar: {
    width: target.min,
    height: target.min,
    borderRadius: target.min / 2,
    overflow: "hidden",
  },
  avatarHit: { flex: 1, alignItems: "center", justifyContent: "center" },
  /** The grey page rises over the scene's foot on a rounded edge (#97). */
  sheet: {
    marginTop: -28,
    marginHorizontal: -space.screen,
    paddingHorizontal: space.screen,
    paddingTop: 22,
    gap: 12,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: colors.bg,
  },
  title: { ...fonts.heavy(34, -0.8), color: colors.text },
  first: { marginTop: 4 },
  section: { ...fonts.heavy(24, -0.4), color: colors.text, marginTop: 12 },
  fab: { position: "absolute", right: space.screen },
  fabCircle: {
    width: FAB,
    height: FAB,
    borderRadius: FAB / 2,
    overflow: "hidden",
  },
  fabHit: { flex: 1, alignItems: "center", justifyContent: "center" },
  pressed: { opacity: 0.7 },
});
