import type { ImageSourcePropType } from 'react-native';

import { weekIndexFor, type NextSession } from '@/entities/program';
import { thumbFor } from '@/widgets/session-player';

/** Sessions the week's goal asks for are never shown above this many: a seven-day
 * week of short moves is a plan, not a target to be short of. */
export const WEEK_GOAL_CAP = 5;

/** "Week 1: 1 of 3": the plan's sessions this week, capped, with the ones done
 * never above it. Rest days are not in it, so they cannot break it. */
export function weekLine(week: number, done: number, goal: number): { week: number; done: number; goal: number } {
  const shown = Math.max(1, Math.min(goal, WEEK_GOAL_CAP));
  return { week, done: Math.min(done, shown), goal: shown };
}

/** The days that make her first week: programme days 1 to 7, whatever the
 * weekday she started on. A Sunday start would otherwise make "Week 1" a week
 * of one day. */
export const FIRST_WEEK_DAYS = 7;

/**
 * "Week 1: 1 of 3" over her first seven days: the days in them that have a
 * session or a test planned, and the ones of those she has done. Null after
 * day 7, when the plan's own calendar week takes over. `planned` and `done`
 * are the plan store's answers for a date, passed in so this stays pure.
 */
export function firstWeekLine(
  dayNumber: number,
  dates: readonly string[],
  planned: (date: string) => boolean,
  done: (date: string) => boolean,
): { week: number; done: number; goal: number } | null {
  if (dayNumber < 1 || dayNumber > FIRST_WEEK_DAYS) return null;
  const days = dates.slice(0, FIRST_WEEK_DAYS);
  const goal = days.filter((date) => planned(date) || done(date)).length;
  return weekLine(1, days.filter(done).length, goal);
}

/** The week of the plan a date falls in, 1-based. */
export function planWeek(planStart: string, today: string): number {
  return Math.max(1, weekIndexFor(planStart, today));
}

/** The picture beside tomorrow's session: the first move's still. The one place
 * Home asks for it, so the photos can replace it here and nowhere else. */
export function tomorrowPhoto(exerciseId: string): ImageSourcePropType | null {
  return thumbFor(exerciseId);
}

/** What names tomorrow's session: the move she has not done when it brings one,
 * else its first move; a test day has no moves. */
export function tomorrowMove(next: NextSession): { id: string; isNew: boolean } | null {
  const fresh = next.day.exercises.find((e) => e.isNew === true);
  const first = fresh ?? next.day.exercises[0];
  return first == null ? null : { id: first.id, isNew: fresh != null };
}
