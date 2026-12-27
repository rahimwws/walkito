import type { Intake } from '@/entities/profile';
import {
  FIRST_WEEK_DAYS,
  IN_SESSION_STOP_PAIN,
  PROTECTED_FEET_EXCLUDE,
  gentleDayToday,
  intakeScore,
  painEntriesOn,
  planMeta,
  planSettings,
  programState,
  todayDayNumber,
  todayKey,
  type Exercise,
} from '@/entities/program';
import { seatedOnlyFor, urgentToday } from '@/entities/relief/safety';

type SafetyIntake = Pick<Intake, 'safety' | 'completedAt' | 'pain' | 'morningPain'>;

export function exerciseAccess(exercise: Exercise, intake: SafetyIntake | null, now = Date.now()) {
  if (urgentToday(intake?.safety, intake == null ? null : todayKey(intake.completedAt), todayKey(now))) return 'stop';
  if (gentleDayToday(now, intake)) return 'relief';

  const day = todayDayNumber(now);
  const settling = day <= FIRST_WEEK_DAYS;
  const settings = planSettings();
  const seated = seatedOnlyFor(intake?.safety) || (settings.seatedStart && settling);
  const loads = exercise.loadsFascia || planMeta(exercise.id)?.fascia;
  if (seated && (exercise.position === 'standing' || exercise.position === 'wall' || loads)) return 'relief';
  const protectedFeet = settings.protectFeet || intake?.safety?.some(answer => answer === 'numb' || answer === 'diabetes');
  if (protectedFeet && PROTECTED_FEET_EXCLUDE.has(exercise.id)) return 'relief';

  if (exercise.id === 'pogo_hops' || (settling && loads)) {
    const pain: number[] = [];
    for (let n = Math.max(1, day - 13); n <= day; n++) {
      const readings = painEntriesOn(n);
      if (n === 1 && !readings.some(entry => entry.kind !== 'flare')) {
        const baseline = intakeScore(intake, programState().startDate, null);
        if (baseline != null) pain.push(baseline);
      }
      for (const entry of readings) pain.push(entry.score);
    }
    if (exercise.id === 'pogo_hops' && pain.some(score => score > 2)) return 'relief';
    if (settling && (pain.at(-1) ?? 0) >= IN_SESSION_STOP_PAIN) return 'relief';
  }
  return 'play';
}
