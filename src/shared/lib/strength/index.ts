import { useSyncExternalStore } from 'react';

import type { SessionFeel } from '@/shared/lib/analytics';
import type { CountedMove, PlanDose } from '@/shared/lib/exercise-dose';
import type { Translate } from '@/shared/lib/i18n';
import { kv } from '@/shared/lib/storage';

const limits = {
  heel_raise_step: 12,
  heel_raise_plain: 12,
  heel_raise_towel: 12,
  split_squat: 12,
  tibialis_raise: 15,
} satisfies Partial<Record<CountedMove, number>>;

type Id = keyof typeof limits;
type Pack = 'none' | 'wear' | 'more';
export type Work = { id: Id; reps: number; pack: Pack };
export type NextLoad = Work & { lastReps: number };

export function trainingStage(records: readonly {
  softened?: boolean;
  feedback: 'easy' | 'ok' | 'hard' | null;
  inSessionPain: number | null;
  date: string;
}[], pain: number | null) {
  let wins = 0;
  let last = '';
  for (const record of records) {
    if (record.feedback === 'hard' || (record.inSessionPain ?? 0) > 4) {
      wins = Math.max(0, wins - 1);
    } else if (!record.softened && record.feedback && last !== record.date) {
      wins++;
    }
    last = record.date;
  }
  return (pain ?? 0) > 4 ? 0 : Math.min(2, Math.floor(wins / 3));
}

function isStrength(id: string): id is Id {
  return Object.hasOwn(limits, id);
}

export function validWork(work: Work | undefined) {
  return work != null && isStrength(work.id)
    && Number.isInteger(work.reps) && work.reps >= 5 && work.reps <= limits[work.id]
    && ['none', 'wear', 'more'].includes(work.pack) && (work.id !== 'tibialis_raise' || work.pack === 'none');
}

export function strengthWork(id: string, dose?: PlanDose): Work | null {
  if (!isStrength(id) || !dose?.reps || dose.sets < 2) return null;
  return { id, reps: dose.reps, pack: dose.moreWeight ? 'more' : dose.addWeight ? 'wear' : 'none' };
}

export function nextLoad({ id, reps, pack }: Work, feel: SessionFeel | undefined, pain: number | null): NextLoad {
  const same: NextLoad = { id, reps, lastReps: reps, pack: pack === 'more' ? 'wear' : pack };
  if (feel === 'hurt') return { ...same, reps: Math.max(5, reps - 2) };
  if (!feel || feel === 'hard' || (pain != null && pain > 4)) return same;
  if (reps === limits[id] && id !== 'tibialis_raise') {
    return { ...same, reps: 8, pack: pack === 'none' ? 'wear' : 'more' };
  }
  return { ...same, reps: Math.min(limits[id], reps + (feel === 'easy' ? 2 : 1)) };
}

const listeners = new Set<() => void>();
let version = 0;
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function useStrengthVersion() {
  return useSyncExternalStore(subscribe, () => version);
}

export function saveLoad(load: NextLoad) {
  kv.set(`strength/${load.id}`, JSON.stringify(load));
  if (load.id.startsWith('heel_raise_')) kv.set(`strength/savedAt/${load.id}`, Date.now());
  version++;
  for (const listener of listeners) listener();
}

export function isCurrentLoad(load: NextLoad) {
  return isStrength(load.id) && kv.getString(`strength/${load.id}`) === JSON.stringify(load);
}

export function strengthDose(id: string, dose: PlanDose, since?: number): PlanDose {
  if (!isStrength(id) || dose.sets < 2) return dose;
  if (since != null && id.startsWith('heel_raise_') && (kv.getNumber(`strength/savedAt/${id}`) ?? 0) <= since) return dose;
  const raw = kv.getString(`strength/${id}`);
  if (!raw) return dose;
  try {
    const load = JSON.parse(raw) as NextLoad;
    if (load.id !== id || !validWork(load) || !validWork({ ...load, reps: load.lastReps })) return dose;
    return { ...dose, reps: load.reps, lastReps: load.lastReps, addWeight: load.pack !== 'none', moreWeight: load.pack === 'more' };
  } catch {
    return dose;
  }
}

export function strengthLabel(t: Translate, id: string, dose?: PlanDose) {
  const work = strengthWork(id, dose);
  if (!work || !dose) return null;
  const values = { sets: dose.sets, reps: work.reps };
  const amount = dose.perSide
    ? t('exercises.strength.perLeg', values)
    : t('exercises.strength.amount', values);
  const line = dose.lastReps == null || dose.lastReps === work.reps
    ? amount
    : t('exercises.strength.previous', { amount, last: dose.lastReps });
  return work.pack === 'none' ? line : t(`exercises.strength.${work.pack}`, { dose: line });
}
