import { getPerson, requestDoctorWarning, stopHeld } from '@/entities/programme';
import {
  PROGRAM,
  TODAY_INDEX,
  completePlanSession,
  keepTestOffToday,
  planSessionDone,
  retestResults,
  planSettings,
  sessions,
  todayDayNumber,
  todayKey,
  type PlanDose,
  type ProgramDay,
} from '@/entities/program';
import { askForPlans, finishFreeStart, hasProgramme, purchases, useLookingAround, type PlansAskedFrom } from '@/entities/purchase';
import { dropDayOneAsk, requestDayOneStart } from '@/entities/session';
import { track } from '@/shared/lib/analytics';
import { moveKeys } from '@/shared/lib/exercise-dose';
import { dosePerSide } from '@/shared/lib/exercise-side';


/**
 * The first session somebody does in the app: two easy minutes, over before
 * they have had time to wonder whether this is for them.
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

/** Every exercise a day-one session can use. */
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
 * types.
 */
export type DayOneStep = { exerciseId: string; seconds: number; perSide: boolean; fixedSide?: 'left' | 'right'; dose?: PlanDose; restAfter?: number };

export type DayOneRun = {
  routineId?: string;
  /** The plan day the run opened on, `YYYY-MM-DD`: what it is filed under,
   * so a run that crosses midnight is still the day it began. */
  date?: string;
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
    date: todayKey(),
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
    steps: ids.map((id) => ({ exerciseId: id, seconds: MOVE_SECONDS, perSide: dosePerSide(id) })),
    minutes: DAY_ONE_MINUTES,
  };
}

export function startFirstSession(steps: readonly DayOneStep[], minutes: number, looking: boolean): DayOneRun {
  const base = dayOneRun();
  if (looking) finishFreeStart();
  track('day1_session_started', { via: 'start' });
  return { ...base, day: { ...base.day, minutes }, minutes, steps };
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
 *
 * Returns whether Day 1 is on record: false when every move was passed over
 * (or a pain stop came before the first was done), which files nothing. A host
 * only marks the first session done on true.
 */
export function finishDayOne(run: DayOneRun, skipped: readonly string[] = [], now: number = Date.now()): boolean {
  const today = run.date ?? todayKey(now);
  const exerciseIds = run.steps.map(step => step.exerciseId);
  const keys = moveKeys(exerciseIds);
  const completed = run.steps.filter((_, i) => !skipped.includes(keys[i]));
  // Every move passed over, or the session stopped before the first was
  // done: nothing was done, so nothing is filed. Day 1 stays ahead.
  if (completed.length === 0) {
    dropDayOneAsk();
    return false;
  }
  let filed = false;
  if (!planSessionDone(today)) {
    filed = true;
    // Only the very first test moves to tomorrow: a returning user's due
    // retest stays where the plan put it.
    if (retestResults().length === 0) keepTestOffToday(now);
    completePlanSession({
      date: today,
      source: 'plan',
      routineId: run.routineId,
      minutes: completed.length === run.steps.length
        ? run.minutes
        : Math.max(1, Math.round(completed.reduce((sum, step) => sum + step.seconds, 0) / 60)),
      exerciseIds,
      skippedIds: skipped,
      now,
    });
  }
  if (filed && completed.length === run.steps.length) track('day1_session_completed');
  dropDayOneAsk();
  return true;
}

/**
 * The session closed before its end, by Pause, End or the sheet: nothing is
 * filed, and the card is not raised again over the Home they came back to.
 * Day 1 stays ahead, free to carry on from where it was left (the "Continue
 * Day 1" row on Home, the plan's Start).
 */
export function leaveDayOneEarly(): void {
  dropDayOneAsk();
}

/**
 * Whether Day 1 went well: done, and not answered "Hard" (the first session
 * on record is Day 1, and its answer, when it was asked, is kept on it). The
 * App Store rating is asked for only after one (`useReviewOnThirdSession`):
 * somebody whose first two minutes were hard is not asked to rate the app.
 */
export function dayOneWentWell(): boolean {
  const first = planSessions()[0];
  return first != null && first.feedback !== 'hard';
}

/** The sessions of the plan itself: not the free routines, which are not Day 1. */
function planSessions() {
  return sessions().filter((session) => session.source === 'plan' || session.source === 'test');
}

/** Whether Day 1 (or any plan session) is on record. A routine from the
 * library or the first steps is not Day 1, and does not take it away. */
export function dayOneDone(): boolean {
  return planSessions().length > 0;
}

/**
 * A plan session tapped by somebody looking around without buying
 * (`lookingAround`): Day 1, which is free, while it is still ahead (no
 * session on record: `finishDayOne` files it as the first), raised as Home's
 * "Day 1" card; once it is done, the plans.
 */
export function answerLockedPlanTap(from: PlansAskedFrom): void {
  if (interceptProgramme(from)) return;
  if (!dayOneDone()) requestDayOneStart();
  else askForPlans(from);
}

/**
 * Whether a plan session tapped now raises the plans: looking around, with
 * Day 1 behind her. What draws a lock on it (the plan's Start and tomorrow,
 * Home's task rows): Day 1, while it is ahead, is free and carries none.
 */
export function planSessionsLocked(looking: boolean, sessionCount: number = planSessions().length): boolean {
  return looking && sessionCount > 0;
}

/** `planSessionsLocked`, following the purchase and the skip. Read with the
 * sessions on record at each render, which a finished session causes. */
export function usePlanSessionsLocked(): boolean {
  const looking = useLookingAround();
  return hasProgramme() ? looking : planSessionsLocked(looking);
}

export function interceptProgramme(from: PlansAskedFrom, target?: Parameters<typeof askForPlans>[1]) {
  const person = getPerson();
  if (!person) return false;
  if (stopHeld(person)) {
    requestDoctorWarning();
    return true;
  }
  if (purchases.entitled()) return false;
  askForPlans(from, target);
  return true;
}
