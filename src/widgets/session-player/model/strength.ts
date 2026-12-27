import type { Intake } from '@/entities/profile';
import {
  allLogs, dateKeyForDay, fromDateKey, intakeScore, painEntriesOn, sessions, todayDayNumber, toDateKey,
} from '@/entities/program';
import { track } from '@/shared/lib/analytics';
import { nextLoad, saveLoad, type NextLoad, type Work } from '@/shared/lib/strength';

import { feedbackOf, feelForAnalytics, type Feel } from './feel';

export function latestPain(intake: Pick<Intake, 'completedAt' | 'pain' | 'morningPain'> | null) {
  const today = todayDayNumber();
  const day = Object.keys(allLogs()).map(Number).filter(d => d <= today && painEntriesOn(d).length).at(-1);
  const reading = day == null ? null : painEntriesOn(day).at(-1);
  const at = day == null ? intake?.completedAt ?? 0 : reading?.at || fromDateKey(dateKeyForDay(day)).getTime();
  const session = sessions().reverse().find(s => s.inSessionPain != null && s.completedAt > at);
  return session?.inSessionPain ?? reading?.score ?? (intake ? intakeScore(intake, toDateKey(new Date(intake.completedAt)), null) : null);
}

export function strengthRun(pain: () => number | null) {
  const answers = new Map<string, { work: Work; feel?: Feel }>();
  let pending: Work | null = null;
  let complete = false;
  let changes: NextLoad[] = [];

  function commit(work: Work, feel?: Feel) {
    const load = nextLoad(work, feel, feel ? pain() : null);
    saveLoad(load);
    if (load.reps !== work.reps) {
      changes = [...changes, load];
      track('strength_changed', { exercise: work.id });
    }
  }

  return {
    get changes() { return changes; },
    dismiss() { pending = null; },
    advance(work: Work | null, last: boolean, partial: boolean) {
      pending = null;
      if (partial) return null;
      if (work && !answers.has(work.id)) {
        answers.set(work.id, { work });
        pending = work;
      }
      if (last && !complete) {
        complete = true;
        for (const answer of answers.values()) commit(answer.work, answer.feel);
      }
      return pending;
    },
    answer(work: Work, feel: Feel) {
      if (pending !== work) return;
      pending = null;
      const sent = feelForAnalytics(feel);
      track('strength_answered', { exercise: work.id, feedback: feedbackOf(feel), ...(sent ? { feel: sent } : {}) });
      if (complete) commit(work, feel);
      else answers.set(work.id, { work, feel });
    },
  };
}
