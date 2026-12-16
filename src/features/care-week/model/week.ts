import {
  addDays,
  attendanceLevel,
  daysBetween,
  logFor,
  programState,
  weekStartOf,
  type LevelInput,
  type Streak,
  type StreakLevel,
} from '@/entities/program';

export const CARE_GOAL = 4;
export type CareMark = StreakLevel | 'spare';

export function careLevel(log: LevelInput['log']): StreakLevel {
  return attendanceLevel({ log, rest: false, beforeCutover: false });
}

type ReadLog = (day: number) => LevelInput['log'];

export function careDaysThisWeek(today: string, start = programState().startDate, read: ReadLog = logFor): number {
  const monday = weekStartOf(today);
  let count = 0;
  for (let i = 0; i < 7; i++) {
    const date = addDays(monday, i);
    if (date > today) break;
    if (date >= start && careLevel(read(daysBetween(start, date) + 1)) !== 'none') count++;
  }
  return count;
}

export function careWeekFor(
  today: string,
  start: string,
  read: ReadLog,
  streak: Streak,
  pendingToday = false,
) {
  const frozen = new Set(streak.frozen);
  const mark = (date: string): CareMark => {
    if (date < start || date > today) return 'none';
    if (pendingToday && date === today) return 'full';
    const day = daysBetween(start, date) + 1;
    const level = careLevel(read(day));
    return level === 'none' && frozen.has(day) ? 'spare' : level;
  };
  const added = pendingToday && today >= start && careLevel(read(daysBetween(start, today) + 1)) === 'none' ? 1 : 0;
  const current = streak.current + added;
  return {
    today,
    start,
    done: careDaysThisWeek(today, start, read) + added,
    mark,
    current,
    total: streak.total + added,
    longest: Math.max(current, streak.longest),
    spares: streak.freezes,
  };
}

export type CareSummary = ReturnType<typeof careWeekFor>;
