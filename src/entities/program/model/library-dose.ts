import { selectedDose } from '@/shared/lib/exercise-dose';
import { strengthDose } from '@/shared/lib/strength';

import { EXERCISES_BY_ID, type Exercise } from './exercises';
import { inLibrary } from './library-parts';
import { planMeta, type Equipment } from './plan/catalogue-meta';
import { doseFor, doseSeconds, type PlanDose } from './plan/dose';
import { prescriptionFor } from './prescription';

export function libraryDose(exercise: Exercise): PlanDose | null {
  const dose = selectedDose(exercise.id);
  if (dose) return strengthDose(exercise.id, dose);
  return planMeta(exercise.id) != null ? doseFor(exercise.id) : prescriptionFor(exercise, 0);
}

export function exerciseEquipment(id: string): readonly Equipment[] {
  if (id === 'heel_raise_step') return ['step'];
  if (id === 'heel_raise_towel' || id === 'towel_scrunch') return ['towel'];
  return planMeta(id)?.equipment ?? [];
}

export function playableMove(id: unknown) {
  if (typeof id !== 'string' || !Object.hasOwn(EXERCISES_BY_ID, id) || !inLibrary(id)) return null;
  const exercise = EXERCISES_BY_ID[id];
  const dose = libraryDose(exercise);
  return dose == null ? null : { id, name: exercise.title, minutes: Math.max(1, Math.round(doseSeconds(dose) / 60)) };
}

export function playlistOf(exercises: readonly { id: string; dose: PlanDose; isNew?: boolean }[]) {
  return exercises.map(({ id, dose, isNew }) => ({
    exerciseId: id,
    seconds: doseSeconds(dose),
    perSide: dose.perSide,
    dose,
    ...(dose.tempo != null && dose.reps != null && id !== 'toe_spread'
      ? { cadence: { tempo: dose.tempo, reps: dose.reps, sets: dose.sets } }
      : {}),
    ...(dose.addWeight === true ? { addWeight: true } : {}),
    ...(isNew === true ? { isNew: true } : {}),
  }));
}
