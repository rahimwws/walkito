import { exerciseById } from '@/entities/program';
import { dailyZones, otherWarmups, type Programme, type SessionId } from '@/entities/programme';
import { programmeSession } from '@/features/next-session';

export function routineLines(programme: Programme, routine: SessionId, now: number) {
  const targeted = routine === 'aching' || otherWarmups(programme).some(id => id === routine);
  const session = programmeSession(programme, routine, now, targeted ? dailyZones(now) : []);
  return session.steps.map(move => exerciseById(move.exerciseId).title);
}
