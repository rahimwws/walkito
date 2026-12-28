import type { LegZone } from '@/entities/leg-zone/relief';
import { getIntake } from '@/entities/profile';
import { sessions, todayKey } from '@/entities/program';
import {
  dailyZones, dayNumber, hasNewPlaces, nextOf, otherWarmups, programmeStart, programmeSteps, raceDays, recounts,
  sessionTiles, soreAfterRecount, stopHeld,
  type Programme, type RoutineDone, type SessionId,
} from '@/entities/programme';
import { PROTOCOLS_BY_ID } from '@/entities/protocols/routines';
import { doseSeconds, IMPACT_MOVES } from '@/shared/lib/exercise-dose';
import { strengthDose, trainingStage } from '@/shared/lib/strength';

import { programmeHistoryStart, sessionLimits } from '../limits';
import { currentProgramme, forMovement, recoveryNow } from './programme-recovery';
import type { ReliefSession } from './session';
import { finished } from './timetable';

export function completedRoutines(records = sessions()): RoutineDone {
  const started = programmeHistoryStart();
  const completed = new Set<string>();
  for (const record of records) {
    const id = record.routineId;
    if (!id || record.completedAt < started || !finished(record)) continue;
    const date = id === 'strength' || id === 'strength_start' ? todayKey(record.completedAt) : record.date;
    completed.add(`${date}:${id}`);
  }
  return (id, day) => completed.has(`${todayKey(day)}:${id}`);
}

export function currentSession(programme: Programme, now: number) {
  return nextOf(programme, now, programmeStart(), completedRoutines())?.session.id ?? programme.sessions[0].id;
}

export function programmeOutlook() {
  const programme = currentProgramme();
  if (!programme) return null;
  const started = programmeStart();
  const records = sessions();
  const done = completedRoutines(records);
  return {
    programme, started, done,
    completed: new Set(records.filter(finished).map(record => record.date)),
    hero(now: number) {
      const next = nextOf(programme, now, started, done);
      const id = next?.session.id ?? programme.sessions[0].id;
      const session = programmeSession(programme, id, now, []);
      return {
        id: session.pick.kind === 'protocol' ? session.pick.id : id,
        start: next?.start ?? null,
        minutes: Math.max(1, Math.round(session.seconds / 60)),
      };
    },
  };
}

function movementNow({ person }: Programme, now: number) {
  const { latest, records, seated } = recoveryNow(person, now);
  const age = dayNumber(now) - dayNumber(programmeStart());
  const adapted = forMovement(person, { latest, seated }, age);
  const data = recounts();
  if (soreAfterRecount(now, data)) adapted.felt = 'worse';
  return { latest, records, seated, age, adapted, data };
}

export function extraWarmups(programme: Programme, now: number, seatedSample: boolean) {
  if (seatedSample || stopHeld(programme.person)) return [];
  const { seated, adapted } = movementNow(programme, now);
  return seated || adapted.felt === 'worse' ? [] : otherWarmups(programme);
}

export function sessionFromGrid(programme: Programme, requested: string | undefined, marks: readonly LegZone[], now: number, seatedSample: boolean) {
  return sessionTiles(programme, marks).find(id => id === requested)
    ?? extraWarmups(programme, now, seatedSample).find(id => id === requested)
    ?? currentSession(programme, now);
}

export function programmeSession(programme: Programme, requested: SessionId, now: number,
  marks: readonly LegZone[] = dailyZones(now), target = marks.length ? marks : programme.person.where): ReliefSession {
  const { person } = programme;
  const limits = sessionLimits(getIntake(), now);
  const { latest, records, seated, age, adapted, data } = movementNow(programme, now);
  const strength = requested === 'strength' || requested === 'strength_start';
  const delayed = strength && (adapted.felt === 'worse'
    || age < 7 && programme.sessions.some(s => s.role === 'strength' && s.fromWeek === 2)
    || (raceDays(person, now) ?? Infinity) <= 7);
  const id = delayed || requested === 'balance' && seated ? 'flare' : requested;
  const returned = id === 'strength' ? data.restoredAt : undefined;
  const history = records.filter(s => s.routineId === id && (returned == null || s.completedAt > returned));
  const softened = hasNewPlaces(person, marks);
  const level = limits.protectedFeet || softened ? 0 : trainingStage(history, latest);
  if (softened) adapted.where = [...new Set([...person.where, ...marks])];
  const moves = softened && id === 'strength' ? 'strength_start' : id;
  const steps = programmeSteps(adapted, moves, now, level, target).flatMap(step => {
    if ((limits.avoidImpact || limits.protectedFeet) && IMPACT_MOVES.has(step.exerciseId)) return [];
    if (limits.protectedFeet && ['star_reach', 'balance_pillow'].includes(step.exerciseId)) return [];
    if (!softened && step.dose && (id === 'strength' || id === 'strength_start')) {
      const dose = strengthDose(step.exerciseId, step.dose, returned);
      return { ...step, dose, seconds: doseSeconds(dose) + (step.restAfter ?? 0) };
    }
    return step;
  });
  const position = seated || adapted.felt === 'worse' ? 'seated' : id === 'aching' ? null
    : id === 'foot_balance' && (level || person.toe === 'yes') ? 'standing' : PROTOCOLS_BY_ID[id].position;
  return {
    ...(softened && { softened }),
    pick: id === 'aching' ? { kind: 'zones', ids: steps.map(step => step.exerciseId) } : { kind: 'protocol', id },
    steps, seconds: steps.reduce((sum, s) => sum + s.seconds, 0), position, free: false, everyone: false,
  };
}
