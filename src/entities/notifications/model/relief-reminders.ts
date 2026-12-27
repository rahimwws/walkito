import { doseSeconds, EXERCISES_BY_ID, libraryDose } from '@/entities/program';

import { FIRST_STEP_KIND } from './first-step';
import type { NotificationKind } from './ladder';
import type { TrialPush } from './trial-week';

export const PLAN_KIND = 'plan-notification';
export const STEP_CHECK_KIND = 'steps-check';
export const ON_FEET_KIND = 'on-feet-check';

export type ReminderTarget = 'first_steps_reminder' | 'at_work' | 'flare' | 'hurts' | 'open' | 'progress' | { exerciseId: string };

export function reminderTarget(data: Readonly<Record<string, unknown>> | null | undefined): ReminderTarget | null {
  if (data?.kind === FIRST_STEP_KIND) return 'first_steps_reminder';
  if (data?.kind === ON_FEET_KIND) return 'at_work';
  if (data?.kind === STEP_CHECK_KIND) return 'hurts';
  if (data?.kind === 'day-one') return 'open';
  if (data?.kind !== PLAN_KIND) return null;
  if (data.open === 'morning-score') return 'first_steps_reminder';
  switch (data.notification) {
    case 'flare': return 'flare';
    case 'gait':
    case 'checkin':
    case 'winback': return 'hurts';
    case 'trial':
      if (data.reason === 'score') return 'first_steps_reminder';
      if (data.reason === 'progress') return 'progress';
      if (data.reason === 'new') {
        const move = playableMove(data.exerciseId);
        if (move != null) return { exerciseId: move.id };
      }
      return 'open';
    default: return null;
  }
}

export function inReliefWindow(kind: NotificationKind, daysAway: number): boolean {
  return kind === 'flare' || kind === 'gait' || kind === 'checkin' || (kind === 'winback' && daysAway === 30);
}

function playableMove(id: unknown) {
  if (typeof id !== 'string' || !Object.hasOwn(EXERCISES_BY_ID, id)) return null;
  const exercise = EXERCISES_BY_ID[id];
  const dose = libraryDose(exercise);
  return dose == null ? null : { id, name: exercise.title, minutes: Math.max(1, Math.round(doseSeconds(dose) / 60)) };
}

export function reliefTrialPush(push: TrialPush): TrialPush | null {
  switch (push.reason) {
    case 'note':
    case 'score':
    case 'progress':
    case 'plain':
      return push;
    case 'new': {
      const move = playableMove(push.facts.newMoveId);
      if (move == null) return null;
      return { ...push, facts: { ...push.facts, newMove: move.name, minutes: move.minutes } };
    }
    default:
      return null;
  }
}

export function windowIds(stored: readonly string[], scheduled: readonly {
  identifier: string;
  content: { data?: Record<string, unknown> | null };
}[]): string[] {
  const slot = /^plan-\d{4}-\d{2}-\d{2}(-followup)?$/;
  const ids = new Set(stored.filter((id) => slot.test(id)));
  for (const { identifier, content } of scheduled) {
    const kind = content.data?.kind;
    if (kind === PLAN_KIND || (kind == null && slot.test(identifier))) ids.add(identifier);
    else ids.delete(identifier);
  }
  return [...ids];
}
