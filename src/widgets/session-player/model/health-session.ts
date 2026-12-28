import type { DayKind, Exercise } from '@/entities/program';
import type { SessionId } from '@/entities/programme';

const workouts: ReadonlySet<string> = new Set([
  'strength', 'strength_start', 'balance', 'foot_balance', 'at_work',
  'pre_run', 'pre_run_calm', 'pre_football', 'pre_basketball', 'pre_tennis', 'pre_gym',
] satisfies SessionId[]);

export function recoveryForHealth(routineId: string | undefined, kind: DayKind, single?: Exercise['category']): boolean {
  if (routineId != null) return !workouts.has(routineId);
  if (single != null) return single !== 'Fitness';
  return kind === 'recovery';
}
