import { getIntake } from '@/entities/profile';
import { gentleDayToday, painEntriesOn, sessions, todayDayNumber, todayKey } from '@/entities/program';
import { dayNumber, nextOf, programmeStart, programmeSteps, raceDays, type Programme, type SessionId } from '@/entities/programme';
import { PROTOCOLS_BY_ID } from '@/entities/protocols/routines';
import { doseSeconds, IMPACT_MOVES } from '@/shared/lib/exercise-dose';
import { strengthDose, trainingStage } from '@/shared/lib/strength';

import { sessionLimits } from '../limits';
import type { ReliefSession } from './session';
import { finished } from './timetable';

export function completedRoutines(now: number) {
  return sessions().flatMap(s => s.routineId && s.date === todayKey(now) && finished(s) ? [s.routineId] : []);
}

export function currentSession(programme: Programme, now: number) {
  return nextOf(programme, now, programmeStart(), completedRoutines(now))?.session.id ?? programme.sessions[0].id;
}

export function programmeSession(programme: Programme, requested: SessionId, now: number): ReliefSession {
  const { person } = programme;
  const intake = getIntake();
  const limits = sessionLimits(intake, now);
  const today = todayDayNumber(now);
  const latest = painEntriesOn(today).at(-1)?.score ?? person.firstPain;
  const age = dayNumber(now) - dayNumber(programmeStart());
  const strength = requested === 'strength' || requested === 'strength_start';
  const delayed = strength && (age < 7 && programme.sessions.some(s => s.role === 'strength' && s.fromWeek === 2)
    || (raceDays(person, now) ?? Infinity) <= 7);
  const id = delayed || gentleDayToday(now, intake) || limits.avoidLoad ? 'flare' : requested;
  const history = sessions().filter(s => s.routineId === id && finished(s));
  const level = limits.protectedFeet ? 0 : trainingStage(history, latest);
  const initialRest = limits.seatedOnly && !person.doctorChecked && !(person.felt === 'worse' && age >= 2);
  const seated = initialRest || (latest ?? 0) >= 6 || person.safety.includes('numb');
  const adapted = {
    ...person, firstPain: seated ? 6 : latest,
    felt: person.felt === 'worse' && age >= 2 ? null : person.felt,
  };
  const steps = programmeSteps(adapted, id, now, level).flatMap(step => {
    if ((limits.avoidImpact || limits.protectedFeet) && IMPACT_MOVES.has(step.exerciseId)) return [];
    if (limits.protectedFeet && ['star_reach', 'balance_pillow'].includes(step.exerciseId)) return [];
    if (step.dose && (id === 'strength' || id === 'strength_start')) {
      const dose = strengthDose(step.exerciseId, step.dose);
      return { ...step, dose, seconds: doseSeconds(dose) + (step.restAfter ?? 0) };
    }
    return step;
  });
  const position = seated || adapted.felt === 'worse' ? 'seated' : id === 'aching' ? null
    : id === 'foot_balance' && (level || person.toe === 'yes') ? 'standing' : PROTOCOLS_BY_ID[id].position;
  return {
    pick: id === 'aching' ? { kind: 'zones', ids: steps.map(step => step.exerciseId) } : { kind: 'protocol', id },
    steps, seconds: steps.reduce((sum, s) => sum + s.seconds, 0), position, free: false, everyone: false,
  };
}
