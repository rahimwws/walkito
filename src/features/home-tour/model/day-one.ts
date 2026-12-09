import {
  PROGRAM,
  TODAY_INDEX,
  completePlanSession,
  exerciseById,
  keepTestOffToday,
  planSessionDone,
  retestResults,
  planSettings,
  sessions,
  todayDayNumber,
  todayKey,
  type ProgramDay,
} from '@/entities/program';
import { askForPlans, useLookingAround, useReviewMode, type PlansAskedFrom } from '@/entities/purchase';
import {
  askForDayOne,
  dropDayOneAsk,
  homeTourForced,
  homeTourState,
  setHomeTourStage,
  useHomeTourStage,
  useHomeTourState,
} from '@/entities/session';
import { track } from '@/shared/lib/analytics';

import { useEffect, useMemo, useState } from 'react';

import { offerAfterDayOneSoon } from './after-day-one';

/**
 * The first session somebody does in the app: two easy minutes, over before
 * they have had time to wonder whether this is for them, and the best footage
 * the app has.
 *
 * It used to be the test (calves, arch and balance, four minutes of being
 * measured), which is the right second day and the wrong first one: the
 * first thing the app asked of a person who had just paid, or had just said
 * "Not now" and come in anyway, was to find out how weak their foot was. Now
 * it is two gentle moves anybody can do, Day 2 a real session with one new
 * move, and the first test waits until Day 5 or the first training day after it.
 */

/** Two moves of a minute: two minutes, the figure on the card. A move done
 * one foot at a time switches feet halfway, as the player does for any held
 * move marked per side. */
export const DAY_ONE_MINUTES = 2;
const MOVES = 2;
const MOVE_SECONDS = (DAY_ONE_MINUTES * 60) / MOVES;

/**
 * The first thing the app shows in motion, and both moves are done sitting
 * on a chair, by everybody: the first two minutes ask nobody to stand at a
 * wall, get down on the floor or balance, least of all somebody of sixty
 * with a sore heel who has not decided yet whether this is for them. Nothing
 * on one leg or with the eyes shut, no jumping.
 *
 * The plantar stretch first, the one the plan gives every morning. Then
 * rolling the sole on a ball, the one that feels best, to end on; for
 * somebody who said in the onboarding there is no ball at home
 * (`equipmentMissing`), the big toe lift instead, which needs only the chair.
 *
 * It used to open standing (ankle rocks) and, without a ball, end lying on
 * the floor (the side leg raise), with the chair kept for a `seatedStart`.
 *
 * Two rather than three: a first session short enough to be finished is the
 * one that gets finished.
 */
const OPENER = 'fascia_stretch';
const CLOSER = 'foot_roll';
/** The closer without a ball. */
const CLOSER_NO_BALL = 'big_toe_lift';

/** Every clip a day-one session can play, for the prefetch to fetch first. */
export const DAY_ONE_CLIPS: readonly string[] = [OPENER, CLOSER, CLOSER_NO_BALL];

/** The moves, as ids: the opener, then the closer (the ball, or the toe lift
 * without one). Not picked by where it hurts: the first two minutes are for
 * everybody, and the plan from tomorrow is the part fitted to them. */
export function dayOneIds(hasBall: boolean): string[] {
  return [OPENER, hasBall ? CLOSER : CLOSER_NO_BALL];
}

/**
 * One move of it: the shape the session player's playlist takes
 * (`PlaylistStep`), spelt out here because a feature cannot reach a widget's
 * types. Held time, no counted reps: a first stretch is not a dose.
 */
export type DayOneStep = { exerciseId: string; seconds: number; perSide: boolean };

export type DayOneRun = {
  /** The day the player runs against: today's, as a gentle one. */
  day: ProgramDay;
  steps: readonly DayOneStep[];
  minutes: number;
};

/**
 * The session as it opens: whether there is a ball is read now, and the run
 * is fixed once it is handed over.
 */
export function dayOneRun(): DayOneRun {
  const ids = dayOneIds(!planSettings().equipmentMissing.includes('ball'));
  const n = todayDayNumber();
  return {
    day: {
      ...PROGRAM[TODAY_INDEX],
      index: n - 1,
      day: n,
      // The kind of the plan's own stretching days, so Health files it as
      // one of those is filed: a workout, not a mindful minute.
      kind: 'mobility',
      minutes: DAY_ONE_MINUTES,
      checkpoint: false,
    },
    // A foot at a time where the catalogue says so, the way the player
    // treats a move it swaps in: the foot changes halfway.
    steps: ids.map((id) => ({ exerciseId: id, seconds: MOVE_SECONDS, perSide: exerciseById(id).perSide === true })),
    minutes: DAY_ONE_MINUTES,
  };
}

/**
 * Finished: the day's plan session, and on to the tour.
 *
 * Filed the way Home's own two-minute version is (`completePlanSession`,
 * source `plan`, two minutes, the moves done), so the streak, Plan, the widget
 * and the server all hear that today is done. The test is kept off today
 * first (`keepTestOffToday`), while today is still open: the first test is due
 * on programme day 5, and for somebody who gets to Day 1 later than that it
 * still never follows the two minutes straight away. The plan is then planned
 * again with Day 1 on file, so Day 2's new move is one she has not done. Once
 * only: a day whose session is already on record is left alone, and the stage
 * moves on either way.
 */
export function finishDayOne(run: DayOneRun, skipped: readonly string[] = [], now: number = Date.now()): void {
  const today = todayKey(now);
  if (!planSessionDone(today)) {
    // Only the very first test moves to tomorrow: a returning user's due
    // retest stays where the plan put it.
    if (retestResults().length === 0) keepTestOffToday(now);
    completePlanSession({
      date: today,
      source: 'plan',
      minutes: run.minutes,
      exerciseIds: run.steps.map((step) => step.exerciseId),
      skippedIds: skipped,
      now,
    });
  }
  track('day1_session_completed');
  dropDayOneAsk();
  if (homeTourState() === 'armed') setHomeTourStage('tour');
  else offerAfterDayOneSoon();
}

/**
 * The session closed before its end, by Pause, End or the sheet: nothing is
 * filed, and the card is not raised again over the Home they came back to.
 * Day 1 stays ahead, free to carry on from where it was left (the "Continue
 * Day 1" row on Home, the plan's Start).
 */
export function leaveDayOneEarly(): void {
  dropDayOneAsk();
  if (homeTourState() === 'armed') setHomeTourStage('tour');
}

/**
 * Whether Day 1 went well: done, and not answered "Hard" (the first session
 * on record is Day 1, and its answer, when it was asked, is kept on it). The
 * App Store rating is asked for only after one (`useReviewOnThirdSession`):
 * somebody whose first two minutes were hard is not asked to rate the app.
 */
export function dayOneWentWell(): boolean {
  const first = sessions()[0];
  return first != null && first.feedback !== 'hard';
}

/**
 * A plan session tapped by somebody looking around without buying
 * (`lookingAround`): Day 1, which is free, while it is still ahead (no
 * session on record: `finishDayOne` files it as the first), raised as Home's
 * "Day 1" card; once it is done, the plans.
 */
export function answerLockedPlanTap(from: PlansAskedFrom): void {
  if (sessions().length === 0) askForDayOne();
  else askForPlans(from);
}

/**
 * Whether a plan session tapped now raises the plans: looking around, with
 * Day 1 behind her. What draws a lock on it (the plan's Start and tomorrow,
 * Home's task rows): Day 1, while it is ahead, is free and carries none.
 */
export function planSessionsLocked(looking: boolean, sessionCount: number = sessions().length): boolean {
  return looking && sessionCount > 0;
}

/** `planSessionsLocked`, following the purchase and the skip. Read with the
 * sessions on record at each render, which a finished session causes. */
export function usePlanSessionsLocked(): boolean {
  return planSessionsLocked(useLookingAround());
}

/** How long after Day 1 is filed its page sheet takes to slide away: what comes
 * next (the setup) waits that long, as nothing may present over a leaving modal. */
const SHEET_AWAY_MS = 800;

/**
 * Whether Day 1 is still ahead of somebody who has just bought: the tour armed
 * and not yet on its second half, with no session or test on record (a phone
 * with history skips the first session, as the tour does) and not the App Review
 * account. The purchase's setup waits for it: the first session comes before
 * the screens that ask things of her, and the root guard reads this to keep the
 * tabs open on it. Held a moment past its end, for the sheet to go.
 */
export function useDayOneAhead(): boolean {
  const state = useHomeTourState();
  const stage = useHomeTourStage();
  const reviewMode = useReviewMode();
  const ahead = useMemo(() => {
    if (state !== 'armed' || stage === 'tour' || reviewMode) return false;
    return homeTourForced() || (retestResults().length === 0 && sessions().length === 0);
  }, [state, stage, reviewMode]);
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (ahead) {
      setHeld(true);
      return undefined;
    }
    const timer = setTimeout(() => setHeld(false), SHEET_AWAY_MS);
    return () => clearTimeout(timer);
  }, [ahead]);
  return ahead || held;
}
