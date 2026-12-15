import { QUIET_FROM_MINUTES } from './limits';
import { EARLIEST_MINUTES } from './trial-week';

export const TRIAL_REMINDER_DAYS = 2;

export type TrialReminder = {
  startedAt: number;
  expiresAt: number;
  willRenew: boolean;
};

export function trialReminderAt(expiresAt: number): number {
  const at = new Date(expiresAt - TRIAL_REMINDER_DAYS * 86_400_000);
  const minute = at.getHours() * 60 + at.getMinutes();
  if (minute < EARLIEST_MINUTES) at.setHours(0, EARLIEST_MINUTES, 0, 0);
  if (minute >= QUIET_FROM_MINUTES) at.setHours(0, QUIET_FROM_MINUTES - 1, 0, 0);
  return at.getTime();
}

export type ScheduledTrial = { startedAt: number; at: number };

export function renewalPlan(
  trial: TrialReminder | null | undefined,
  enabled: boolean,
  previous: ScheduledTrial | null,
  now: number,
): 'hold' | 'cancel' | { trial: TrialReminder; at: number } {
  if (!enabled) return 'cancel';
  if (trial === undefined) return 'hold';
  if (trial == null || !trial.willRenew || !Number.isFinite(trial.startedAt) || trial.startedAt > now || trial.expiresAt <= now) {
    return 'cancel';
  }
  if (previous?.startedAt === trial.startedAt && previous.at <= now) return 'hold';
  const at = trialReminderAt(trial.expiresAt);
  return at > trial.startedAt && at > now && at < trial.expiresAt ? { trial, at } : 'cancel';
}
