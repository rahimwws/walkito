import type { DayType } from '@/entities/program';

export type WeekMark = 'planned' | 'test' | 'skipped';

export function weekMark(type: DayType, past: boolean, done: boolean): WeekMark | null {
  if (type === 'rest') return null;
  if (past && !done) return 'skipped';
  return type === 'test' ? 'test' : 'planned';
}
