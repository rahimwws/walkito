import { RELIEF_HOWS } from './pick';

export function scheduledMoments<T extends string>(choices: readonly T[]) {
  return choices.filter((key): key is Exclude<T, 'flare'> => key !== 'flare');
}

export const MOMENTS = scheduledMoments(RELIEF_HOWS);
export type Moment = (typeof MOMENTS)[number];
export type Timetable = { moment: Moment; days: number[]; minutes: number };

export function momentTiles(preferred: Moment | null, hasSpots: boolean, available: (key: Moment) => boolean) {
  return MOMENTS
    .filter(key => key !== 'aching' || hasSpots || preferred === key)
    .map(key => ({ key, locked: !available(key) }))
    .sort((a, b) => Number(a.locked) - Number(b.locked) || Number(b.key === preferred) - Number(a.key === preferred));
}

export function isMoment(value: unknown): value is Moment {
  return MOMENTS.some((key) => value === key);
}

export function readTimetable(raw?: string): Timetable | null {
  if (!raw) return null;
  try {
    const { moment, days, minutes } = JSON.parse(raw);
    if (!isMoment(moment) || !Array.isArray(days) || !days.length ||
      days.some(day => !Number.isInteger(day) || day < 0 || day > 6) ||
      !Number.isInteger(minutes) || minutes < 0 || minutes >= 1440) return null;
    return { moment, days, minutes };
  } catch {
    return null;
  }
}

export function leadMinutes(moment: string): number {
  switch (moment) {
    case 'pre_run': return 15;
    case 'pre_gym': return 20;
    case 'pre_football':
    case 'pre_tennis': return 30;
    default: return 0;
  }
}

export function initialMinutes(moment: Moment, now: Date) {
  const minutes = now.getHours() * 60 + now.getMinutes();
  return moment === 'first_steps' && (minutes < 4 * 60 || minutes >= 11 * 60) ? 7 * 60 : minutes;
}

export function occurrences(schedule: Timetable, now: number, days: number) {
  const slots: { start: number; fire: number }[] = [];
  const today = new Date(now);
  for (let offset = 0; offset <= days; offset++) {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset, 0, schedule.minutes);
    if (!schedule.days.includes(date.getDay())) continue;
    const start = date.getTime();
    const fire = start - leadMinutes(schedule.moment) * 60_000;
    if (fire > now) slots.push({ start, fire });
  }
  return slots;
}

export function inHomeWindow(schedule: Timetable, now: number): boolean {
  const date = new Date(now);
  if (!schedule.days.includes(date.getDay())) return false;
  const delta = now - date.setHours(0, schedule.minutes, 0, 0);
  return delta >= -120 * 60_000 && delta <= 60 * 60_000;
}

type RecordSummary = { source: string; exercises: readonly { status: string }[] };

export function finished(record: RecordSummary) {
  return record.source !== 'test' && record.exercises.length > 0 && record.exercises.every(move => move.status !== 'skipped');
}

export function completedOn(records: readonly (RecordSummary & { date: string; routineId?: string })[], moment: Moment, id: string, date: string) {
  return records.some(record => record.date === date && (record.routineId === moment || record.routineId === id) && finished(record));
}

export function askAfter(records: readonly RecordSummary[], last: number | undefined): 1 | 3 | null {
  const count = records.filter(finished).length;
  if (count === 1 && last == null) return 1;
  return count === 3 && last === 1 ? 3 : null;
}
