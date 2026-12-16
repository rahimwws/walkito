import { EXERCISES_BY_ID, logFor, todayDayNumber, writeLog } from '@/entities/program';

import { clearResume, type ResumePoint } from './session-resume';

export function completedBeforeResume(resume: ResumePoint | null, ids: readonly string[]): Set<string> {
  if (resume == null) return new Set();
  const done = resume.completed ?? ids.slice(0, resume.step).filter((id) => !resume.skipped.includes(id));
  return new Set(done.filter((id) => Object.hasOwn(EXERCISES_BY_ID, id)));
}

export function keepStoppedWork(resumeId: string, completed: ReadonlySet<string>, startedAt: number, library = false): void {
  clearResume(resumeId);
  const day = todayDayNumber(startedAt);
  const previous = logFor(day)?.exercisesDone ?? [];
  writeLog(day, {
    sessionEndedEarly: true,
    exercisesDone: [...new Set([...previous, ...completed])],
    ...(library && completed.size > 0 ? { libraryDone: true } : {}),
  }, startedAt);
}
