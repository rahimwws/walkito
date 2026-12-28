import { getIntake } from '@/entities/profile';
import { sessions, todayKey } from '@/entities/program';
import { dayNumber, nextOf, programmeStart, programmeSteps, raceDays, type Programme, type SessionId } from '@/entities/programme';
import { PROTOCOLS_BY_ID } from '@/entities/protocols/routines';
import { doseSeconds, IMPACT_MOVES } from '@/shared/lib/exercise-dose';
import { strengthDose, trainingStage } from '@/shared/lib/strength';

import { sessionLimits } from '../limits';
import { currentProgramme, forMovement, recoveryNow } from './programme-recovery';
import type { ReliefSession } from './session';
import { finished } from './timetable';

export function completedRoutines(now: number, records = sessions()) {
  const date = todayKey(now);
  return records.flatMap(s => s.routineId && s.date === date && finished(s) ? [s.routineId] : []);
}

export function currentSession(programme: Programme, now: number) {
  return nextOf(programme, now, programmeStart(), completedRoutines(now))?.session.id ?? programme.sessions[0].id;
}

export function programmeOutlook() {
  const programme = currentProgramme();
  if (!programme) return null;
  const started = programmeStart();
  const records = sessions();
  return {
    programme, started,
    completed: new Set(records.filter(finished).map(record => record.date)),
    hero(now: number) {
      const next = nextOf(programme, now, started, completedRoutines(now, records));
      const id = next?.session.id ?? programme.sessions[0].id;
      const session = programmeSession(programme, id, now);
      return {
        id: session.pick.kind === 'protocol' ? session.pick.id : id,
        start: next?.start ?? null,
        minutes: Math.max(1, Math.round(session.seconds / 60)),
      };
    },
  };
}

export function programmeSession(programme: Programme, requested: SessionId, now: number): ReliefSession {
  const { person } = programme;
  const intake = getIntake();
  const limits = sessionLimits(intake, now);
  const { latest, records, seated } = recoveryNow(person, now);
  const age = dayNumber(now) - dayNumber(programmeStart());
  const strength = requested === 'strength' || requested === 'strength_start';
  const delayed = strength && (person.felt === 'worse' && age < 2
    || age < 7 && programme.sessions.some(s => s.role === 'strength' && s.fromWeek === 2)
    || (raceDays(person, now) ?? Infinity) <= 7);
  const id = delayed || requested === 'balance' && seated ? 'flare' : requested;
  const history = records.filter(s => s.routineId === id);
  const level = limits.protectedFeet ? 0 : trainingStage(history, latest);
  const adapted = forMovement(person, { latest, seated }, age);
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
