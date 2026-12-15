import { getLanguage, translatorFor, type Language } from '@/shared/lib/i18n';

import type { Message } from './copy';
import { PRIORITY } from './ladder';
import { blockedReason, pauseStatus, type DeliveryState } from './limits';

export const FIRST_STEP_KIND = 'first-step';

const MINUTES_IN_DAY = 24 * 60;

/** Minutes past midnight, whole, inside one day. */
export function clampWake(minutes: number): number {
  if (!Number.isFinite(minutes)) return 7 * 60;
  const whole = Math.round(minutes);
  return ((whole % MINUTES_IN_DAY) + MINUTES_IN_DAY) % MINUTES_IN_DAY;
}

/**
 * When the routine is due: tomorrow at her wake time, counted from the day
 * the onboarding ended (`from`), in local time. Always tomorrow, never later
 * today: every screen says "tomorrow".
 */
export function firstStepAt(from: number, wakeMinutes: number): number {
  const at = new Date(from);
  at.setHours(0, 0, 0, 0);
  at.setDate(at.getDate() + 1);
  at.setMinutes(clampWake(wakeMinutes));
  return at.getTime();
}

/** Minutes past midnight of a moment, local time. */
export function minutesOfDay(at: number): number {
  const d = new Date(at);
  return d.getHours() * 60 + d.getMinutes();
}

/**
 * The time the first-step routine is really due, for every label that names
 * it: the moment laid or kept (`at`) when there is one, else her wake time.
 * A label read from the wake time alone drifts from the notification when the
 * wake time is observed later (`wakeMinutes` follows HealthKit weekly) or the
 * onboarding's optional question was skipped.
 */
export function firstStepMinutes(at: number | null, wake: number): number {
  return at != null && Number.isFinite(at) ? minutesOfDay(at) : clampWake(wake);
}

/** Minutes after her wake time the plan's own daily session reminder comes. */
export const PLAN_REMINDER_AFTER_WAKE = 15;

/**
 * When the plan's daily session (the five minutes, not the first steps) is
 * reminded: her chosen reminder, else the time she usually starts, else a
 * quarter of an hour after she wakes. The first-step routine is at the wake
 * time itself (`firstStepMinutes`), so the two are distinct on purpose.
 */
export function planReminderMinutes(reminder: number | null | undefined, usual: number | null | undefined, wake: number): number {
  return reminder ?? usual ?? clampWake(wake + PLAN_REMINDER_AFTER_WAKE);
}

/**
 * The morning's moment moved to a wake time she has just given, on the day it
 * is already due. Null when nothing is due, it has been shown, or it is
 * already at that time.
 */
export function firstStepRetimed(at: number | null, handled: boolean, wake: number): number | null {
  if (at == null || handled) return null;
  const minutes = clampWake(wake);
  if (minutesOfDay(at) === minutes) return null;
  const next = new Date(at);
  next.setHours(0, minutes, 0, 0);
  return next.getTime();
}

/** How early an open still counts as that morning's: she may wake before her alarm. */
export const EARLY_MS = 2 * 60 * 60_000;
/** The latest an open still counts as that morning: noon, or six hours after
 * her wake time for somebody who gets up late. */
const LATE_HOURS = 6;

function sameDay(a: number, b: number): boolean {
  const x = new Date(a);
  const y = new Date(b);
  return x.getFullYear() === y.getFullYear() && x.getMonth() === y.getMonth() && x.getDate() === y.getDate();
}

/**
 * Whether an open of the app now is her first that morning, for somebody who
 * has not had the routine yet: the day it is due, from two hours before her
 * wake time to noon (or six hours after it, whichever is later). Once only:
 * `handled` is set by the first open that shows it, or by the notification's
 * tap.
 */
export function firstStepDueInApp(now: number, at: number | null, handled: boolean): boolean {
  if (at == null || handled || !sameDay(now, at)) return false;
  const noon = new Date(at);
  noon.setHours(12, 0, 0, 0);
  const latest = Math.max(noon.getTime(), at + LATE_HOURS * 60 * 60_000);
  return now >= at - EARLY_MS && now < latest;
}

/** Not worth laying a notification this close to its moment. */
const MIN_LEAD_MS = 10 * 60_000;

/**
 * Whether the first-step notification is still owed: its morning is ahead,
 * the routine has not been shown, and none is waiting. For somebody who said
 * yes to notifications after the onboarding (on the Day 1 done screen, say),
 * when the one laid as it ended was refused by the system.
 */
export function firstStepOwed(now: number, at: number | null, handled: boolean, pending: boolean): boolean {
  return at != null && !handled && !pending && at - now >= MIN_LEAD_MS;
}

export function firstStepAllowed(state: DeliveryState, dateKey: string, at: number): boolean {
  return pauseStatus(state, dateKey) === 'running' &&
    blockedReason(state, dateKey, PRIORITY.checkin, minutesOfDay(at)) == null;
}

export function firstStepMessage(language: Language = getLanguage()): Message {
  const t = translatorFor(language);
  return { title: t('notifications.trialScoreTitle'), body: t('notifications.trialScoreBody') };
}

/** "7:00", "07:00" or "7:00 AM", as the language writes a time of day. */
export function wakeLabel(minutes: number, language: string): string {
  const at = new Date(2000, 0, 1, 0, 0, 0, 0);
  at.setMinutes(clampWake(minutes));
  return new Intl.DateTimeFormat(language, { hour: 'numeric', minute: '2-digit' }).format(at);
}
