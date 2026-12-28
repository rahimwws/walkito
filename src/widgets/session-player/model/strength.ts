import { programmeHistoryStart } from '@/features/next-session/limits';
import type { Intake } from '@/entities/profile';
import {
  allLogs, dateKeyForDay, fromDateKey, intakeScore, painEntriesOn, sessions, todayDayNumber, toDateKey,
} from '@/entities/program';
import { track } from '@/shared/lib/analytics';
import { isCurrentLoad, nextLoad, saveLoad, type NextLoad, type Work } from '@/shared/lib/strength';

import { feedbackOf, feelForAnalytics, type Feel } from './feel';

export function latestPain(intake: Pick<Intake, 'completedAt' | 'pain' | 'morningPain'> | null) {
  const started = programmeHistoryStart();
  const today = todayDayNumber();
  const day = Object.keys(allLogs()).map(Number).filter(d => d <= today && painEntriesOn(d).length).at(-1);
  const reading = day == null ? null : painEntriesOn(day).filter(entry => entry.at >= started).at(-1);
  const at = day == null ? intake?.completedAt ?? 0 : reading?.at || fromDateKey(dateKeyForDay(day)).getTime();
  const session = sessions().reverse().find(s => s.inSessionPain != null && s.completedAt >= started && s.completedAt > at);
  return session?.inSessionPain ?? reading?.score ?? (intake ? intakeScore(intake, toDateKey(new Date(intake.completedAt)), null) : null);
}

export type SavedStrength = { work: Work; load: NextLoad; increased: boolean };

export function strengthRun(pain: () => number | null, saved: readonly SavedStrength[] = []) {
  const recorded = new Map(saved.map(entry => [entry.work.id, entry]));
  const answers = new Map<string, { work: Work; feel?: Feel }>();
  let pending: Work | null = null;
  let complete = false;

  function changes() {
    return [...recorded.values()].flatMap(({ work, load }) =>
      load.reps !== work.reps && isCurrentLoad(load) ? [load] : []);
  }

  function commit(work: Work, feel?: Feel, stopped = false) {
    const load = nextLoad(work, stopped && feel !== 'hurt' ? undefined : feel, feel ? pain() : null);
    saveLoad(load);
    recorded.set(work.id, { work, load, increased: (feel === 'easy' || feel === 'right') && load.reps !== work.reps });
    return load;
  }

  function finish(stopped = false) {
    if (complete) return;
    complete = true;
    if (recorded.size && (stopped || (pain() ?? 0) > 4)) {
      for (const { work, load, increased } of recorded.values()) {
        if (increased && isCurrentLoad(load)) commit(work);
      }
    }
    for (const { work, feel } of answers.values()) commit(work, feel, stopped);
    answers.clear();
    for (const load of changes()) track('strength_changed', { exercise: load.id });
  }

  return {
    get changes() { return complete ? changes() : []; },
    checkpoint() {
      for (const [id, { work, feel }] of answers) {
        if (work === pending) continue;
        commit(work, feel);
        answers.delete(id);
      }
      return recorded.size ? [...recorded.values()] : undefined;
    },
    finish(stopped = false) {
      pending = null;
      finish(stopped);
    },
    dismiss() { pending = null; },
    advance(work: Work | null, last: boolean, cutShort: boolean) {
      pending = null;
      if (!cutShort && work && !answers.has(work.id) && !recorded.has(work.id)) {
        answers.set(work.id, { work });
        pending = work;
      }
      if (last) finish();
      return pending;
    },
    answer(work: Work, feel: Feel) {
      if (pending !== work) return;
      pending = null;
      const sent = feelForAnalytics(feel);
      track('strength_answered', { exercise: work.id, feedback: feedbackOf(feel), ...(sent ? { feel: sent } : {}) });
      if (complete) {
        const load = commit(work, feel);
        if (load.reps !== work.reps) track('strength_changed', { exercise: work.id });
      } else answers.set(work.id, { work, feel });
    },
  };
}
