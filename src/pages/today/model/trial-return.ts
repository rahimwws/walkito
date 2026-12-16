import type { TodayWork } from './today-work';

export function trialChange(work: Pick<TodayWork, 'type' | 'reason' | 'exercises'>) {
  if (work.type === 'test') return { kind: 'test' } as const;
  if (work.type === 'rest') return { kind: 'rest' } as const;
  if (work.reason != null) return { kind: 'adjusted', reason: work.reason } as const;
  const move = work.exercises.find((exercise) => exercise.isNew);
  return move ? { kind: 'new', id: move.id } as const : { kind: 'planned' } as const;
}

export function trialMorning(
  readings: readonly { day: number; value: number }[],
  when: (day: number) => number | undefined,
  start: number,
  now: number,
) {
  for (let i = readings.length - 1; i >= 0; i--) {
    const at = when(readings[i].day);
    if (at != null && at >= start && at <= now) return { at, score: readings[i].value };
  }
  return null;
}
