import type { Intake } from '@/entities/profile';
import {
  FIRST_WEEK_DAYS,
  IN_SESSION_STOP_PAIN,
  intakeScore,
  painEntriesOn,
  planSettings,
  programState,
  todayDayNumber,
} from '@/entities/program';
import { seatedOnlyFor } from '@/entities/relief/safety';

export function sessionLimits(intake: Pick<Intake, 'pain' | 'morningPain' | 'safety' | 'completedAt'> | null, now = Date.now()) {
  const day = todayDayNumber(now);
  const settings = planSettings();
  const settling = day <= FIRST_WEEK_DAYS;
  const protectedFeet = settings.protectFeet || !!intake?.safety?.some(answer => answer === 'numb' || answer === 'diabetes');
  const pain: number[] = [];
  for (let n = Math.max(1, day - 13); n <= day; n++) {
    const readings = painEntriesOn(n);
    if (n === 1 && !readings.some(entry => entry.kind !== 'flare')) {
      const baseline = intakeScore(intake, programState().startDate, null);
      if (baseline != null) pain.push(baseline);
    }
    for (const entry of readings) pain.push(entry.score);
  }
  return {
    settling,
    equipmentMissing: settings.equipmentMissing,
    seatedOnly: seatedOnlyFor(intake?.safety) || (settings.seatedStart === true && settling),
    protectedFeet,
    avoidImpact: protectedFeet || pain.some(score => score > 2),
    avoidLoad: settling && (pain.at(-1) ?? 0) >= IN_SESSION_STOP_PAIN,
  };
}
