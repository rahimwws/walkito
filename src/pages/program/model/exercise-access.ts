import type { Intake } from '@/entities/profile';
import {
  PROTECTED_FEET_EXCLUDE,
  gentleDayToday,
  planMeta,
  type Exercise,
} from '@/entities/program';
import { urgentStop } from '@/entities/relief/safety';
import { sessionLimits } from '@/features/next-session/limits';
import { IMPACT_MOVES } from '@/shared/lib/exercise-dose';

type SafetyIntake = Pick<Intake, 'safety' | 'doctorChecked' | 'completedAt' | 'pain' | 'morningPain'>;

export function exerciseAccess(exercise: Exercise, intake: SafetyIntake | null, now = Date.now()) {
  if (urgentStop(intake)) return 'stop';
  if (gentleDayToday(now, intake)) return 'relief';

  const { seatedOnly, protectedFeet, avoidImpact, avoidLoad } = sessionLimits(intake, now);
  const loads = exercise.loadsFascia || planMeta(exercise.id)?.fascia;
  if (seatedOnly && (exercise.position === 'standing' || exercise.position === 'wall' || loads)) return 'relief';
  if (protectedFeet && PROTECTED_FEET_EXCLUDE.has(exercise.id)) return 'relief';
  if (avoidImpact && IMPACT_MOVES.has(exercise.id)) return 'relief';
  if (avoidLoad && loads) return 'relief';
  return 'play';
}
