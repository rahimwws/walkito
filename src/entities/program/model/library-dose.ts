import { EXERCISES_BY_ID, type Exercise } from './exercises';
import { planMeta } from './plan/catalogue-meta';
import { doseFor, doseSeconds, type PlanDose } from './plan/dose';
import { prescriptionFor } from './prescription';

export function libraryDose(exercise: Exercise): PlanDose | null {
  return planMeta(exercise.id) != null ? doseFor(exercise.id) : prescriptionFor(exercise, 0);
}

export function playableMove(id: unknown) {
  if (typeof id !== 'string' || !Object.hasOwn(EXERCISES_BY_ID, id)) return null;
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
    ...(dose.tempo != null && dose.reps != null
      ? { cadence: { tempo: dose.tempo, reps: dose.reps, sets: dose.sets } }
      : {}),
    ...(dose.addWeight === true ? { addWeight: true } : {}),
    ...(isNew === true ? { isNew: true } : {}),
  }));
}
