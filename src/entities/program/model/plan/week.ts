import { RETEST_MINUTES } from '../day-templates';
import { daysBetween, fromDateKey, toDateKey } from '../state';

import {
  CHAINS,
  CHAINS_VERSION,
  currentLevels,
  PLAN_META,
  planMeta,
  PROGRESSING,
  type ChainName,
  type PlanKind,
} from './catalogue-meta';
import { doseFor, doseSeconds, fitDoses, type PlanDose } from './dose';
import { allowed, atOrBelow, nearestOn, nextAbove, type EligibilityContext } from './eligibility';
import { GOAL_SPECS, pickFocus, type Goal, type GoalType } from './goals';

/**
 * The week: built once, from the focus goal and everything the last week said.
 *
 * Pure. Every input is passed in — pain, feedback, levels, equipment — so the
 * same inputs always make the same week and the rules can be tested one at a
 * time. `store.ts` gathers the inputs and keeps the result.
 */

export type DayType = PlanKind | 'test' | 'rest';

export type PlannedExercise = {
  id: string;
  /** The level the dose was read at — the exercise's own, or lower when stepped back. */
  level: number;
  dose: PlanDose;
  /** Serves the week's focus goal. Never dropped when a day shrinks. */
  focus: boolean;
  /** The one move of the session she has not done before, in the first week:
   * shown as "New today" on the session and in the player. */
  isNew?: boolean;
  /** Keeps a reached goal ticking over, at a lower dose. */
  maintaining?: boolean;
};

export type PlanDay = {
  /** `YYYY-MM-DD`. */
  date: string;
  /** 0 = Monday … 6 = Sunday. */
  weekday: number;
  type: DayType;
  exercises: PlannedExercise[];
  minutes: number;
};

export type RationaleKind = 'first' | 'painUp' | 'hard' | 'easy' | 'painLow' | 'newFocus' | 'default';

export type Rationale = { kind: RationaleKind; /** The pain figure for `painLow`. */ n?: number };

/** Indices into `CHAINS`. `_chains` is the layout they count in; see `currentLevels`. */
export type ChainLevels = Record<ChainName, number> & { _chains?: number };

export type WeekPlan = {
  /** Monday, `YYYY-MM-DD`. */
  weekStart: string;
  /** 1-based, weeks since the plan began. */
  weekIndex: number;
  focus: GoalType | null;
  days: PlanDay[];
  rationale: Rationale;
  /** Exercise ids that appear this week and in no week before it. */
  newThisWeek: string[];
  /** Where each chain stood when the week was built — the next week starts here. */
  levels: ChainLevels;
};

export type SessionFeedback = {
  date: string;
  feedback: 'easy' | 'ok' | 'hard' | null;
  exerciseIds: readonly string[];
};

export type DaysPerWeek = 3 | 5 | 7;
export type SessionMinutes = 3 | 5 | 10;

export type WeekInput = {
  weekStart: string;
  weekIndex: number;
  /** Today, so a test is never put on a day that has already gone. */
  today: string;
  /** The plan's first day; days before it are not part of the plan. */
  planStart: string;
  goals: readonly Goal[];
  /** The outcome's steps, in order — the focus's tiebreak. Empty without one. */
  steps?: readonly GoalType[];
  daysPerWeek: DaysPerWeek;
  defaultMinutes: SessionMinutes;
  /** Big-toe work on strength days (`PlanSettings.toeWork`). */
  toeWork?: boolean;
  /** Everything except `settling`, which the builder sets from the week index. */
  eligibility: Omit<EligibilityContext, 'settling'>;
  levels: ChainLevels;
  /** Last week's sessions with how they felt. */
  lastWeekFeedback: readonly SessionFeedback[];
  /** Morning pain, last seven days and the seven before, oldest first. */
  painLastWeek: readonly (number | null)[];
  painWeekBefore: readonly (number | null)[];
  /** Average morning pain across the first week, for the pain-to-strength switch. */
  painStart: number | null;
  previousFocus: GoalType | null;
  /**
   * Every exercise id that appeared in an earlier week — null when no earlier
   * week was planned, in which case nothing can honestly be called new.
   */
  seenBefore: ReadonlySet<string> | null;
  /** When the next test is due, `YYYY-MM-DD`, or null. */
  testDue: string | null;
  /**
   * The first day an overdue test may go on, when that is later than `today`:
   * tomorrow once today's session is done, or the day a test was put off to
   * ("Test tomorrow"). Omitted, it is `today`.
   */
  testFrom?: string;
  /** No test on file yet: the first one goes on a training day, never a rest day. */
  firstTest?: boolean;
  /** Every move she has already done, for the first week's "New today". Omitted: none. */
  doneIds?: ReadonlySet<string>;
};

/** The shape of the week by how many days the user wants. Strength days never touch. */
export const WEEK_SHAPES: Readonly<Record<DaysPerWeek, readonly DayType[]>> = {
  3: ['strength', 'rest', 'strength', 'rest', 'strength', 'rest', 'rest'],
  5: ['strength', 'mobility', 'strength', 'balance', 'strength', 'rest', 'rest'],
  7: ['strength', 'mobility', 'strength', 'balance', 'strength', 'mobility', 'recovery'],
};

/** The first test is not before this day of the programme: Day 1 is a short
 * session, Day 2 a real one with a move to learn, and the first Foot Check
 * waits for a body that has met the moves (the first planned training day on or after it). */
export const FIRST_TEST_DAY = 5;

/** The first week of the programme, in which each session may carry one move
 * she has not done yet. */
export const FIRST_WEEK_DAYS = 7;

/** Day 2 is a real session of about this many minutes, whatever the usual length. */
export const DAY_TWO_MINUTES = 5;

/** What may be a "New today" move in the first week, in the order they are offered:
 * short, easy, and nothing on one leg for somebody who starts seated. */
const NEW_MOVE_POOL: readonly string[] = [
  'ankle_rocks',
  'calf_stretch_bent',
  'big_toe_lift',
  'single_leg_hold',
  'calf_stretch_straight',
  'short_foot_seated',
  'hip_abduction',
  'heel_raise_double',
];

/** Moves a first-week day falls back on when the new ones are cut away: all of them
 * are in Day 1's two minutes. */
const FAMILIAR_POOL: readonly string[] = ['fascia_stretch', 'foot_roll', 'big_toe_lift'];

export const MIN_EXERCISES = 2;
export const MAX_EXERCISES = 4;

export const DEFAULT_LEVELS: ChainLevels = { calf: 0, arch: 0, balance: 0, hip: 0, mobility: 0, recovery: 0, _chains: CHAINS_VERSION };

/** Test cadence: every two weeks until the first goal is reached, then every four. */
export const TEST_EVERY_DAYS = 14;
export const TEST_EVERY_DAYS_AFTER_GOAL = 28;

/** Monday of the week `dateKey` falls in. */
export function weekStartOf(dateKey: string): string {
  const date = fromDateKey(dateKey);
  const offset = (date.getDay() + 6) % 7;
  return toDateKey(new Date(date.getFullYear(), date.getMonth(), date.getDate() - offset));
}

export function addDays(dateKey: string, days: number): string {
  const date = fromDateKey(dateKey);
  return toDateKey(new Date(date.getFullYear(), date.getMonth(), date.getDate() + days));
}

/** 1-based week number of `dateKey` in a plan that began on `planStart`. */
export function weekIndexFor(planStart: string, dateKey: string): number {
  return Math.floor(daysBetween(weekStartOf(planStart), weekStartOf(dateKey)) / 7) + 1;
}

function mean(values: readonly (number | null)[]): number | null {
  const logged = values.filter((v): v is number => v != null);
  if (logged.length === 0) return null;
  return logged.reduce((sum, v) => sum + v, 0) / logged.length;
}

/** The chain a goal's focus exercise climbs on strength days. Exported so the
 * plan screen can say when a week stepped up or back on it. */
export function focusChainOf(goal: GoalType): ChainName {
  // Pain is worked by the calf chain on a strength day: slow, heavy calf
  // raises are the loading the heel-pain evidence rests on (Rathleff 2014).
  return goal === 'pain_free_mornings' ? 'calf' : GOAL_SPECS[goal].chain;
}

/**
 * The highest index on a chain a goal may climb to.
 *
 * Pain climbs the calf chain up to the single-leg raise on a towel, the
 * high-load raise from Rathleff 2014, and no further: the heel drop off a step
 * and hopping wait until pain is no longer the focus. It used to stop at level
 * 2, the two-foot hold, so the work with the best evidence for heel pain was
 * never reached while the heel hurt.
 */
function capFor(goal: GoalType | null, chain: ChainName): number {
  if (goal !== 'pain_free_mornings' || chain !== 'calf') return CHAINS[chain].length - 1;
  return CHAINS.calf.indexOf('heel_raise_towel');
}

/**
 * Rule 9: move a chain one step.
 *
 * Guided by pain, as the heel-pain guidance asks, rather than by how easy it
 * felt: up when the last two sessions with that exercise were done and neither
 * was "hard" and morning pain did not rise over the week; down when pain rose
 * by two or any session last week was "hard". Otherwise it stays. It used to
 * want two "easy" in a row, which most weeks never gave, so the load sat still.
 */
export function progress(
  levels: ChainLevels,
  chain: ChainName,
  input: Pick<WeekInput, 'lastWeekFeedback' | 'painLastWeek' | 'painWeekBefore'>,
  ctx: EligibilityContext,
  cap: number,
): ChainLevels {
  const at = levels[chain];
  const current = CHAINS[chain][at];
  const recent = mean(input.painLastWeek);
  const before = mean(input.painWeekBefore);
  const rise = recent != null && before != null ? recent - before : 0;
  const anyHard = input.lastWeekFeedback.some((s) => s.feedback === 'hard');
  if (rise >= 2 || anyHard) {
    const down = atOrBelow(chain, at - 1, ctx);
    return down == null ? levels : { ...levels, [chain]: down.index };
  }
  const withIt = input.lastWeekFeedback.filter((s) => s.exerciseIds.includes(current));
  const lastTwo = withIt.slice(-2);
  if (lastTwo.length === 2 && lastTwo.every((s) => s.feedback === 'easy' || s.feedback === 'ok') && rise <= 0) {
    const up = nextAbove(chain, at, ctx);
    if (up != null && up.index <= cap) return { ...levels, [chain]: up.index };
  }
  return levels;
}

function planned(id: string, focus: boolean, hasStep: boolean, level?: number, maintaining = false): PlannedExercise {
  const at = level ?? planMeta(id)?.level ?? 1;
  return { id, level: at, dose: doseFor(id, at, hasStep), focus, ...(maintaining ? { maintaining } : {}) };
}

/** The exercise a chain is at, clamped to what is allowed. Null when nothing on it is. */
function chainExercise(chain: ChainName, levels: ChainLevels, ctx: EligibilityContext, cap?: number): string | null {
  const at = Math.min(levels[chain], cap ?? CHAINS[chain].length - 1);
  return nearestOn(chain, at, ctx)?.id ?? null;
}

/** A rotating pick from a pool, so consecutive days and weeks differ. */
function rotate(pool: readonly string[], seed: number, count: number, ctx: EligibilityContext, exclude: readonly string[] = []): string[] {
  const usable = pool.filter((id) => allowed(id, ctx) && !exclude.includes(id));
  if (usable.length === 0) return [];
  const out: string[] = [];
  for (let i = 0; i < usable.length && out.length < count; i += 1) {
    out.push(usable[(seed + i) % usable.length]);
  }
  return out;
}

/** Any allowed exercise carrying the focus goal's tag, from a pool. */
function focusFromPool(pool: readonly string[], goal: GoalType, ctx: EligibilityContext, seed: number): string | null {
  const tag = GOAL_SPECS[goal].tag;
  const tagged = pool.filter((id) => planMeta(id)?.tags.includes(tag) && allowed(id, ctx));
  return tagged.length === 0 ? null : tagged[seed % tagged.length];
}

/**
 * Rule 8: two to four exercises that fit the minutes. The focus exercise goes
 * first and is never cut; the rest are added in order while there is time, and
 * the doses are then cut to the minutes (`fitDoses`), since the focus exercise
 * and the minimum of two can take longer than the day has on their own.
 */
function fit(candidates: PlannedExercise[], minutes: number): PlannedExercise[] {
  const unique: PlannedExercise[] = [];
  for (const c of candidates) if (!unique.some((u) => u.id === c.id)) unique.push(c);
  const budget = minutes * 60;
  const out: PlannedExercise[] = [];
  let used = 0;
  for (const c of unique) {
    if (out.length >= MAX_EXERCISES) break;
    const cost = doseSeconds(c.dose);
    if (c.focus || out.length < MIN_EXERCISES || used + cost <= budget) {
      out.push(c);
      used += cost;
    }
  }
  return fitDoses(out, minutes);
}

const MOBILITY_POOL = CHAINS.mobility;

/** The plantar stretch done every day for heel pain. */
const MORNING_STRETCH_ID = 'fascia_stretch';

/** Ten ten-second holds a foot, fewer on a short day so the session keeps its other work. */
function dailyStretchDose(minutes: SessionMinutes): PlanDose {
  return { sets: 1, reps: minutes >= 10 ? 10 : minutes >= 5 ? 6 : 4, holdSec: 10, perSide: true };
}
const RECOVERY_POOL = CHAINS.recovery;

export function buildWeek(input: WeekInput): WeekPlan {
  const settling = input.weekIndex === 1;
  const ctx: EligibilityContext = { ...input.eligibility, settling };
  const hasStep = !input.eligibility.equipmentMissing.includes('step');

  const focus = pickFocus(input.goals, {
    weekIndex: input.weekIndex,
    painStart: input.painStart,
    painRecent: mean(input.painLastWeek),
    order: input.steps,
  });

  // Progression on every chain an active goal climbs, then every chain clamped
  // to what is allowed this week — week one and missing equipment can both
  // pull a chain back. Only the focus chain used to move, so a second goal's
  // exercise stayed at its first dose for good.
  let levels: ChainLevels = { ...currentLevels(input.levels), _chains: CHAINS_VERSION };
  if (focus != null && input.weekIndex > 1) {
    const climbed = new Set<ChainName>();
    const active = [focus, ...input.goals.filter((g) => g.status === 'active' && g.type !== focus).map((g) => g.type)];
    for (const goal of active) {
      const chain = goal === focus ? focusChainOf(goal) : GOAL_SPECS[goal].chain;
      if (climbed.has(chain) || !PROGRESSING.includes(chain)) continue;
      climbed.add(chain);
      levels = progress(levels, chain, input, ctx, capFor(focus, chain));
    }
  }
  for (const chain of Object.keys(CHAINS) as ChainName[]) {
    const clamped = nearestOn(chain, levels[chain], ctx);
    if (clamped != null) levels[chain] = clamped.index;
  }

  const secondary = input.goals.filter((g) => g.status === 'active' && g.type !== focus).map((g) => g.type);
  const maintaining = input.goals.filter((g) => g.status === 'maintaining').map((g) => g.type);

  const painActive = input.goals.some((g) => g.type === 'pain_free_mornings' && g.status === 'active');

  const shape = WEEK_SHAPES[input.daysPerWeek];
  const testDay = testDateIn(input);
  let strengthCount = 0;

  const built: PlanDay[] = shape.map((shaped, weekday) => {
    const date = addDays(input.weekStart, weekday);
    const programDay = daysBetween(input.planStart, date) + 1;
    if (programDay < 1) {
      return { date, weekday, type: 'rest', exercises: [], minutes: 0 };
    }
    if (date === testDay) {
      return { date, weekday, type: 'test', exercises: [], minutes: RETEST_MINUTES };
    }
    // Day 2 is a real session whatever the week's shape says: the day after the
    // first two minutes is the one that decides whether there is a third.
    const slot: DayType = programDay === 2 && (shaped === 'rest' || shaped === 'test') ? 'mobility' : shaped;
    if (slot === 'rest' || slot === 'test') {
      return { date, weekday, type: 'rest', exercises: [], minutes: 0 };
    }
    const minutes: SessionMinutes = programDay === 2 && input.defaultMinutes > DAY_TWO_MINUTES ? DAY_TWO_MINUTES : input.defaultMinutes;
    const seed = input.weekIndex * 7 + weekday;
    const candidates: PlannedExercise[] = [];

    // Rule 3: every session carries the focus goal.
    const focusExercise = focus == null ? null : focusFor(slot, focus, levels, ctx, seed);
    if (focusExercise != null) candidates.push(planned(focusExercise, true, hasStep));

    // Heel pain: the plantar stretch every day, ten holds of ten seconds
    // (DiGiovanni), not only when the mobility rotation comes round to it.
    if (painActive && allowed(MORNING_STRETCH_ID, ctx)) {
      const at = candidates.findIndex((c) => c.id === MORNING_STRETCH_ID);
      if (at >= 0) candidates[at] = { ...candidates[at], dose: dailyStretchDose(minutes) };
      else candidates.push({ id: MORNING_STRETCH_ID, level: 1, dose: dailyStretchDose(minutes), focus: focus === 'pain_free_mornings' });
    }

    if (slot === 'strength') {
      strengthCount += 1;
      // Rule 4: secondary goals rotate across the other slots.
      if (secondary.length > 0) {
        const goal = secondary[(strengthCount - 1) % secondary.length];
        const id = secondaryFor(goal, levels, ctx, seed);
        if (id != null) candidates.push(planned(id, false, hasStep));
      }
      // Rule 5: a maintained goal, on the first and third strength day, one level down.
      if (maintaining.length > 0 && (strengthCount === 1 || strengthCount === 3)) {
        const goal = maintaining[(strengthCount - 1) % maintaining.length];
        const id = secondaryFor(goal, levels, ctx, seed);
        if (id != null) {
          const level = Math.max(1, (planMeta(id)?.level ?? 1) - 1);
          candidates.push(planned(id, false, hasStep, level, true));
        }
      }
      if (focus === 'arch_hold') {
        // The band works the tibialis posterior, which holds the inner arch up:
        // every strength day once it is allowed, the arch's own seated work
        // the day does not already hold until then.
        const taken = candidates.map((c) => c.id);
        const id = allowed('band_inversion', ctx) ? 'band_inversion' : rotate(['big_toe_lift', 'short_foot_seated'], seed, 1, ctx, taken)[0];
        if (id != null) candidates.push(planned(id, false, hasStep));
      } else if (input.toeWork === true) {
        // A big toe that will not lift, or a bunion: the toe's own strength,
        // seated and level one. The arch focus above already carries it.
        for (const id of rotate(['big_toe_lift'], seed, 1, ctx)) candidates.push(planned(id, false, hasStep));
      }
      for (const id of rotate(MOBILITY_POOL, seed, 1, ctx)) candidates.push(planned(id, false, hasStep));
    } else if (slot === 'mobility') {
      for (const id of rotate(MOBILITY_POOL, seed, 3, ctx)) candidates.push(planned(id, false, hasStep));
    } else if (slot === 'balance') {
      const id = chainExercise('balance', levels, ctx);
      if (id != null) candidates.push(planned(id, false, hasStep));
      for (const acc of rotate(['ankle_rocks', 'hip_abduction'], seed, 1, ctx)) candidates.push(planned(acc, false, hasStep));
    } else if (slot === 'recovery') {
      for (const id of rotate(RECOVERY_POOL, seed, 1, ctx)) candidates.push(planned(id, false, hasStep));
      for (const id of rotate(MOBILITY_POOL, seed, 1, ctx)) candidates.push(planned(id, false, hasStep));
    }

    return { date, weekday, type: slot, exercises: fit(candidates, minutes), minutes };
  });
  const days = introduceNewMoves(built, input, ctx, hasStep);

  const inWeek = new Set(days.flatMap((d) => d.exercises.map((e) => e.id)));
  const seen = input.seenBefore;
  const newThisWeek = input.weekIndex === 1 || seen == null ? [] : [...inWeek].filter((id) => !seen.has(id));

  return {
    weekStart: input.weekStart,
    weekIndex: input.weekIndex,
    focus,
    days,
    rationale: rationaleFor(input, focus),
    newThisWeek,
    levels,
  };
}

/**
 * The first week's "New today": programme days 2 to 7 each carry at most one
 * move she has not done, tagged `isNew`.
 *
 * "Not done" is what is on file plus what the plan put on the days before it,
 * in order. A session with several unfamiliar moves keeps its focus move (else
 * its first) as the new one and swaps the rest for familiar ones, so the tag
 * is true and the day is not a pile of firsts. A session with none gets one
 * from `NEW_MOVE_POOL`: easy, photographed, nothing on one leg when she starts
 * seated. Day 2 always ends with exactly one.
 */
function introduceNewMoves(days: PlanDay[], input: WeekInput, ctx: EligibilityContext, hasStep: boolean): PlanDay[] {
  const safe: EligibilityContext = { ...ctx, settling: true };
  const seen = new Set(input.doneIds ?? []);
  return days.map((day) => {
    const programDay = daysBetween(input.planStart, day.date) + 1;
    const session = day.type !== 'rest' && day.type !== 'test';
    if (programDay < 1 || programDay > FIRST_WEEK_DAYS || !session) return day;
    const remember = (list: readonly PlannedExercise[]) => list.forEach((e) => seen.add(e.id));
    if (programDay === 1) {
      remember(day.exercises);
      return day;
    }
    let exercises = day.exercises;
    const unseen = exercises.filter((e) => !seen.has(e.id));
    let chosen = unseen.find((e) => e.focus) ?? unseen[0];
    if (chosen != null) {
      const extras = unseen.filter((e) => e !== chosen);
      if (extras.length > 0) {
        exercises = exercises.filter((e) => !extras.includes(e));
        for (const id of FAMILIAR_POOL) {
          if (exercises.length >= MIN_EXERCISES) break;
          if (allowed(id, safe) && !exercises.some((e) => e.id === id)) exercises = [...exercises, planned(id, false, hasStep)];
        }
      }
    } else {
      const id = NEW_MOVE_POOL.find((candidate) => !seen.has(candidate) && allowed(candidate, safe) && !exercises.some((e) => e.id === candidate));
      if (id != null) {
        const added = planned(id, false, hasStep);
        let drop = -1;
        if (exercises.length >= MAX_EXERCISES) exercises.forEach((e, i) => (e.focus ? undefined : (drop = i)));
        exercises = [...exercises.filter((_, i) => i !== drop), added];
        chosen = added;
      }
    }
    const tagged = chosen == null ? exercises : exercises.map((e) => (e.id === chosen.id ? { ...e, isNew: true } : e));
    const fitted = fitDoses(tagged, day.minutes);
    remember(fitted);
    return { ...day, exercises: fitted };
  });
}

/** The focus goal's exercise for a day of this kind. */
function focusFor(slot: PlanKind, goal: GoalType, levels: ChainLevels, ctx: EligibilityContext, seed: number): string | null {
  const chain = focusChainOf(goal);
  if (slot === 'strength') {
    return chainExercise(chain, levels, ctx, capFor(goal, chain)) ?? focusFromPool(MOBILITY_POOL, goal, ctx, seed);
  }
  const pool = slot === 'mobility' ? MOBILITY_POOL : slot === 'recovery' ? [...RECOVERY_POOL, ...MOBILITY_POOL] : [...CHAINS.balance, 'ankle_rocks', 'hip_abduction'];
  const tagged = focusFromPool(pool, goal, ctx, seed);
  if (tagged != null) return tagged;
  // Nothing of the day's own kind serves the goal: bring the goal's exercise,
  // at the bottom of its chain — a mobility day stays light.
  return nearestOn(chain, 0, ctx)?.id ?? null;
}

/** A secondary or maintained goal's exercise on a strength day. */
function secondaryFor(goal: GoalType, levels: ChainLevels, ctx: EligibilityContext, seed: number): string | null {
  if (goal === 'pain_free_mornings') return focusFromPool(MOBILITY_POOL, goal, ctx, seed);
  const chain = GOAL_SPECS[goal].chain;
  return chainExercise(chain, levels, ctx);
}

/** The day the test goes on this week, if one is due. */
function testDateIn(input: WeekInput): string | null {
  if (input.testDue == null) return null;
  const weekEnd = addDays(input.weekStart, 6);
  if (daysBetween(input.testDue, weekEnd) < 0) return null; // due after this week
  // Due inside the week, or overdue: never on a day already gone — nor on one
  // whose session is done, nor before the day a test was put off to.
  const earliest = [input.today, input.testFrom ?? input.today].reduce(
    (latest, date) => (daysBetween(latest, date) > 0 ? date : latest),
    input.weekStart,
  );
  let on = daysBetween(earliest, input.testDue) >= 0 ? input.testDue : earliest;
  // The first test is a Foot Check on a day she trains: a rest day is moved on
  // to the next one, and a week with none left leaves it to the next week.
  if (input.firstTest === true) {
    const shape = WEEK_SHAPES[input.daysPerWeek];
    while (daysBetween(on, weekEnd) >= 0 && shape[daysBetween(input.weekStart, on)] === 'rest') on = addDays(on, 1);
  }
  return daysBetween(on, weekEnd) >= 0 ? on : null;
}

/** The first line that applies — section 4.4. */
export function rationaleFor(input: WeekInput, focus: GoalType | null): Rationale {
  if (input.weekIndex === 1) return { kind: 'first' };
  const recent = mean(input.painLastWeek);
  const before = mean(input.painWeekBefore);
  const rise = recent != null && before != null ? recent - before : 0;
  if (rise >= 2) return { kind: 'painUp' };
  const hard = input.lastWeekFeedback.filter((s) => s.feedback === 'hard').length;
  if (hard >= 2) return { kind: 'hard' };
  const easy = input.lastWeekFeedback.filter((s) => s.feedback === 'easy').length;
  if (easy >= 2 && Math.abs(rise) < 1) return { kind: 'easy' };
  const logged = input.painLastWeek.filter((p): p is number => p != null);
  if (logged.length >= 3 && logged.every((p) => p <= 2)) return { kind: 'painLow', n: Math.max(...logged) };
  if (focus != null && input.previousFocus != null && focus !== input.previousFocus) return { kind: 'newFocus' };
  return { kind: 'default' };
}

/** Every exercise the plan could ever schedule — for tests and the prefetch. */
export const PLANNABLE_IDS: readonly string[] = PLAN_META.map((row) => row.id);
