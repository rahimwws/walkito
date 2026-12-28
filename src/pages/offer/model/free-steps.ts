import { dailyZones, hasNewPlaces, programmeSteps, type Programme } from '@/entities/programme';
import { timedStep } from '@/entities/protocols/routines';

export function freeSteps({ person, free }: Programme, seated: boolean, now: number, marks = dailyZones(now)) {
  if (seated) return programmeSteps({ ...person, felt: 'worse' }, free.id, now);
  if (!hasNewPlaces(person, marks)) return free.steps;
  const where = [...new Set([...person.where, ...marks])];
  const moves = free.id === 'strength' ? 'strength_start' : free.id;
  const steps = programmeSteps({ ...person, where }, moves, now, 0, person.where).slice(0, 2);
  return steps.map(step => ({
    ...timedStep(step.exerciseId, 120 / steps.length), fixedSide: step.fixedSide, switchAtHalf: step.switchAtHalf,
  }));
}
