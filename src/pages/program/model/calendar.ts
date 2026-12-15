import type { PlanDay } from '@/entities/program';

type Slot = Pick<PlanDay, 'date' | 'type'>;

export type CalendarMark = 'done' | 'session' | 'test' | 'missed';

export function calendarMark(
  date: string,
  type: Slot['type'] | undefined,
  start: string,
  today: string,
  done: boolean,
): CalendarMark | null {
  if (date < start) return null;
  if (done && date <= today) return 'done';
  if (type == null || type === 'rest') return null;
  if (date < today) return 'missed';
  return type === 'test' ? 'test' : 'session';
}
