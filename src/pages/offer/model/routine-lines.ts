import { exerciseById } from '@/entities/program';
import { dailyZones, type Programme, type SessionId } from '@/entities/programme';
import { programmeSession } from '@/features/next-session';

export function routineLines(programme: Programme, routine: SessionId, now: number) {
  const session = programmeSession(programme, routine, now, routine === 'aching' ? dailyZones(now) : []);
  return session.steps.map(move => exerciseById(move.exerciseId).title);
}
