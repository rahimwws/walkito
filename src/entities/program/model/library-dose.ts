import type { Exercise } from './exercises';
import { planMeta } from './plan/catalogue-meta';
import { doseFor, type PlanDose } from './plan/dose';
import { prescriptionFor } from './prescription';

export function libraryDose(exercise: Exercise): PlanDose | null {
  return planMeta(exercise.id) != null ? doseFor(exercise.id) : prescriptionFor(exercise, 0);
}
