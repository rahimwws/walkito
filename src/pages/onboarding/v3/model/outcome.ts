/**
 * What the v3 answers amount to: the intake that is kept, the plan that is
 * started, its settings, the reminder, and what the paywall is told.
 *
 * v3 collects its answers into the same record the classic flow uses (the
 * same keys, the same values), so the rules that turn answers into a plan are
 * the classic ones, called from here and not copied: `intakeFrom`,
 * `startingPlan`, `planSettingsFrom`, `safetyPlan` behind them. A question
 * v3 does not ask leaves its key unset, and the default applies.
 *
 * Pure: `finish.ts` writes it down. Kept apart so the test can load it
 * without the entities that touch the phone.
 */
import type { LegZone } from '@/entities/leg-zone';
import type { Intake } from '@/entities/profile';
import { kindFrom, type PlanKind } from '@/entities/profile/model/story';
import type { PlanSettings } from '@/entities/program';

import { chose } from '../../model/answers';
import { intakeFrom, planSettingsFrom, startingPlan, type MiniTestAnswers, type StartingPlan } from '../../model/intake';
import { habitOf, heelOf, reminderFor, type HeelAnswer } from '../../model/journey';
import { zonesIn } from '../../model/pain-areas';
import { PLANS, recommendedIndex } from '../../model/plans';

import { listOf } from './flow';
import { hurts, type V3Answers } from './steps';

/** The daily reminder comes this long after she gets up, unless she tied the
 * session to another moment of her day (`habit`). The notification
 * scheduler's own morning offset (`AFTER_WAKE_MINUTES`). */
export const REMINDER_AFTER_WAKE_MINUTES = 15;

const DAY_MINUTES = 24 * 60;

/** The wake time she gave, minutes past midnight, or null when the question
 * was not answered (not asked, or stepped over by a link). */
export function wakeGiven(answers: V3Answers): number | null {
  const raw = Array.isArray(answers.wake) ? answers.wake[0] : answers.wake;
  if (typeof raw !== 'string' || raw.trim() === '') return null;
  const value = Number(raw);
  return Number.isInteger(value) && value >= 0 && value < DAY_MINUTES ? value : null;
}

/**
 * The daily reminder, minutes past midnight, from the wake time she gave:
 * a quarter of an hour after it, or the moment of the day she tied the
 * session to when v3 asks for one. Null when she gave no wake time: the
 * plan's own default stands then.
 *
 * The classic flow set the reminder from the phone's stored wake time before
 * it had asked for hers, so her answer never reached it.
 */
export function reminderFrom(answers: V3Answers): number | null {
  const wake = wakeGiven(answers);
  if (wake == null) return null;
  const habit = habitOf(answers);
  return habit != null ? reminderFor(habit, wake) : (wake + REMINDER_AFTER_WAKE_MINUTES) % DAY_MINUTES;
}

/** The Foot Check's answers, when v3 ran it (the classic keys). */
function miniTestOf(answers: V3Answers): MiniTestAnswers | null {
  const toe = listOf(answers['test-toe'])[0];
  if (!chose(answers, 'miniTest', 'test') || toe == null) return null;
  return { arch: toe === 'yes' || toe === 'no' || toe === 'unsure' ? toe : null, balanceLeft: null, balanceRight: null };
}

export type V3Outcome = {
  /** Kept as her answers (`saveIntake`). */
  intake: Intake;
  /** The plan that is started (`startProgram`). */
  plan: StartingPlan;
  /** Only what was answered (`seedPlanSettings`), the reminder included. */
  settings: Partial<PlanSettings>;
  /** Her wake time, when she gave one (`setWakeMinutes`). */
  wake: number | null;
  /** The daily reminder, when she gave a wake time. Also in `settings`. */
  reminder: number | null;
  /** Both sides: the asymmetry signals are switched off. */
  bilateral: boolean;
  /** This morning's number with the zones, for today's check-in; null when
   * nothing hurts. */
  morning: { score: number; zones: LegZone[] } | null;
  /** How the opening blocks are paced: the `plan_weeks` analytics value. */
  planWeeks: number;
  /** For the paywall (`saveStory`). v3 has no move inside the onboarding. */
  story: { kind: PlanKind; goals: string[]; moved: boolean };
  /** As typed, trimmed; empty when she gave none. */
  name: string;
  /** The Foot Check, when v3 ran it. */
  footCheck: { heel: HeelAnswer | null; measured: number };
};

export function outcomeOf(answers: V3Answers, now: number = Date.now()): V3Outcome {
  const miniTest = miniTestOf(answers);
  const intake = intakeFrom(answers, miniTest, now);
  const reminder = reminderFrom(answers);
  const heel = heelOf(answers);
  return {
    intake,
    plan: startingPlan(intake, answers),
    settings: planSettingsFrom(answers, reminder, miniTest),
    wake: wakeGiven(answers),
    reminder,
    bilateral: intake.side === 'both',
    morning: hurts(answers) && intake.morningPain != null ? { score: intake.morningPain, zones: zonesIn(answers.pain) } : null,
    planWeeks: PLANS[recommendedIndex(intake.runner)].weeks,
    story: {
      kind: kindFrom(listOf(answers.role)[0] ?? null, listOf(answers.day)[0] ?? null),
      goals: listOf(answers.goals),
      moved: listOf(answers.firstMove)[0] === 'done' || answers.firstMove === 'done',
    },
    name: typeof answers.name === 'string' ? answers.name.trim() : '',
    footCheck: { heel, measured: (heel != null ? 1 : 0) + (miniTest != null ? 1 : 0) },
  };
}
