import type { Intake } from '@/entities/profile';
import {
  FIRST_WEEK_DAYS,
  IN_SESSION_STOP_PAIN,
  dateKeyForDay,
  intakeScore,
  painEntriesOn,
  planSettings,
  todayDayNumber,
} from '@/entities/program';
import { getPerson, programmeStart } from '@/entities/programme';
import { seatedOnlyFor } from '@/entities/relief/safety';

export function programmeHistoryStart() {
  return getPerson() ? programmeStart() : 0;
}

export function sessionLimits(intake: Pick<Intake, 'pain' | 'morningPain' | 'safety' | 'completedAt'> | null, now = Date.now()) {
  const day = todayDayNumber(now);
  const started = programmeHistoryStart();
  const first = started ? todayDayNumber(started) : 1;
  const settings = planSettings();
  const settling = day - first < FIRST_WEEK_DAYS;
  const protectedFeet = settings.protectFeet || !!intake?.safety?.some(answer => answer === 'numb' || answer === 'diabetes');
  const pain: number[] = [];
  for (let n = Math.max(first, day - 13); n <= day; n++) {
    const readings = painEntriesOn(n).filter(entry => entry.at >= started);
    if (n === first && !readings.some(entry => entry.kind !== 'flare')) {
      const baseline = intakeScore(intake, dateKeyForDay(first), null);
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
