/**
 * What the program remembers, and how it works out what day it is.
 *
 * One rule governs this whole file: **`currentDay` is derived, never counted.**
 * A counter looks simpler right up until someone flies east, reinstalls the
 * app, or leaves it closed for a fortnight — then it is silently wrong and
 * every screen downstream inherits the error. Two dates subtracted cannot
 * drift, so the day number is recomputed from the start date every time it is
 * asked for.
 *
 * Everything here works offline. There is no server in the read path.
 */

import { useSyncExternalStore } from 'react';

import { track } from '@/shared/lib/analytics';
import { kv } from '@/shared/lib/storage';

import { blockFor, lastDayOf, type PlanLength } from './blocks';
import { kindFor } from './day-templates';
import { requestPlanPush } from './plan/push-request';

/** The program's own phase. Maintenance is not the end; it is the second half. */
export type ProgramPhase = 'program' | 'maintenance';

/**
 * Where the plan leans, from what the user said hurts.
 *
 * - `foot`: heel, arch, plantar fascia — the plan as written.
 * - `calf`: achilles and shin. The same plan with the calf and soleus given
 *   more room, because that is where those complaints are loaded from.
 * - `hip`: knee and hip. The foot-and-calf plan is still the base — it is what
 *   this app is — with the hip work brought forward from Control.
 */
export type ProgramFocus = 'foot' | 'calf' | 'hip';

export type ProgramState = {
  planLength: PlanLength;
  /** Calendar date the plan began, as `YYYY-MM-DD` in the user's local time. */
  startDate: string;
  /**
   * How far back the plan has been walked, if at all.
   *
   * Never positive: the plan does not accelerate. See `adapt.ts`.
   */
  progressionOffset: number;
  phase: ProgramPhase;
  focus: ProgramFocus;
};

/** One check-in: what they said, when, and where it hurt. */
export type PainEntry = {
  /** 0–10. */
  score: number;
  /** Epoch milliseconds — the day says which day, this says when inside it. */
  at: number;
  question?: 'firstSteps' | 'day';
  /** Zone ids from the leg map. Absent when nobody pointed at anything. */
  zones?: string[];
  /**
   * `flare`: "it hurts right now", any time of day, which leads to relief and
   * never stands for the day's check-in. Absent: the day's check-in, of which
   * there is one, corrected in place (`logPain`).
   */
  kind?: 'flare';
};

export type DayLog = {
  dayNumber: number;
  /** `YYYY-MM-DD`, the day the entry belongs to. */
  date: string;
  /**
   * The day's *first* reading, 0–10, or null if nobody logged one.
   *
   * The morning one, as the name says. It used to be whatever was written last,
   * which quietly made the name a lie the moment a second check-in was allowed:
   * somebody who woke at seven and felt fine by evening would have had their
   * seven overwritten by a two, and the engine would have adapted tomorrow off
   * a reading taken twelve hours after the moment it cares about.
   *
   * Every reading, including this one, is also in `painEntries`.
   */
  painMorning: number | null;
  onboardingMorning?: true;
  morningStretchDone: boolean;
  sessionCompleted: boolean;
  /** Ended on a mid-session pain report. Still counts as completed. */
  sessionEndedEarly: boolean;
  hoursOnFeet: number | null;
  /** Exercise ids actually done. */
  exercisesDone: string[];
  /**
   * Where it hurt at the most recent check-in, as zone ids from the leg map.
   *
   * Optional, because every entry written before the map existed has none and a
   * required field would make those unreadable. Empty and absent mean the same
   * thing — nobody pointed at anything — which is why nothing distinguishes
   * them.
   */
  painZones?: string[];
  /**
   * A Library routine was finished this day. It keeps the streak — any finished
   * routine does — but it is not the plan's session, which stays open.
   */
  libraryDone?: boolean;
  /**
   * Every check-in made on this day, oldest first.
   *
   * A day is not one answer. A foot can hurt in the morning, settle by midday
   * and hurt again after a walk, and a model with one slot per day makes the
   * user choose which of those was true — or silently keeps the last one, which
   * is the same thing with the choice hidden. Asking twice is normal; this is
   * where both answers go.
   *
   * Optional for the same reason as `painZones`: entries written before it
   * existed have none, and `painMorning` still carries their single reading.
   */
  painEntries?: PainEntry[];
  /**
   * When the session was finished, as epoch milliseconds.
   *
   * The date on the entry says which day it belongs to; this says when inside
   * it. The programme needs both — a plan that runs on dates alone would offer
   * tomorrow's session at one minute past midnight to somebody who trained at
   * eleven, and the rest between sessions is the part that does the work.
   */
  completedAt?: number;
};

const DAY_MS = 86_400_000;

const STATE_KEY = 'program/state';
const LOGS_KEY = 'program/logs';
const VERSION_KEY = 'program/schema';

/**
 * The shape of what is on disk.
 *
 * Bumped when a stored record would be read wrongly by this build rather than
 * merely incompletely. Version 2 drops the backdated start and the sample
 * fortnight that shipped with version 1: a device carrying those would keep
 * opening on day 17 with completions nobody performed, and no amount of correct
 * code downstream can tell that apart from a real history.
 */
const SCHEMA_VERSION = 2;

/**
 * Whether the record on disk was written by this build.
 *
 * Read once. A mismatch discards the program's own keys and nothing else —
 * the profile, the appearance override and the onboarding flag are not ours to
 * throw away.
 */
function schemaCurrent(): boolean {
  return Number(kv.getString(VERSION_KEY)) === SCHEMA_VERSION;
}

function markSchemaCurrent(): void {
  kv.set(VERSION_KEY, String(SCHEMA_VERSION));
}

/**
 * A fresh install starts on day 1.
 *
 * This used to backdate the start by sixteen days so the screens opened on the
 * sample fortnight they were designed against. That is exactly the wrong
 * default for a real user: they installed the app today, so today is day 1 of
 * Settle, and every completed day on the path from here is one they did.
 */
const SEED_DAYS_ELAPSED = 0;

/** A `Date` as `YYYY-MM-DD` in local time. */
export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** A `YYYY-MM-DD` key back to local midnight. */
export function fromDateKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

/**
 * Whole calendar days between two date keys.
 *
 * Both sides are pinned to local midnight before subtracting, so a daylight
 * saving change — which makes one day 23 or 25 hours long — cannot round a day
 * away. Subtracting raw timestamps is what produces the classic "the app
 * skipped a day in March" bug.
 */
export function daysBetween(fromKey: string, toKey: string): number {
  const from = fromDateKey(fromKey).getTime();
  const to = fromDateKey(toKey).getTime();
  return Math.round((to - from) / DAY_MS);
}

/**
 * The day number for a date, 1-based.
 *
 * Day 1 is the start date itself. Days before it come back as zero or negative,
 * which callers treat as "the plan has not started" rather than clamping — a
 * clamp would show day 1's session to someone whose plan begins next week.
 */
export function dayNumberFor(state: ProgramState, dateKey: string): number {
  return daysBetween(state.startDate, dateKey) + 1;
}

/** A start date that puts the user `elapsed` days in as of now. */
function backdated(elapsed: number, now: number): string {
  return toDateKey(new Date(now - elapsed * DAY_MS));
}

function defaultState(now: number): ProgramState {
  return {
    planLength: 84,
    startDate: backdated(SEED_DAYS_ELAPSED, now),
    progressionOffset: 0,
    phase: 'program',
    focus: 'foot',
  };
}

/**
 * A default that is written down.
 *
 * `readState` used to hand back a fresh default whenever nothing was stored,
 * and nothing ever stored one — `setProgramState` had no callers. So every
 * launch began a new plan dated today, and every user was on day 1 every day:
 * the path never moved, no block ever closed, and no retest ever came round.
 * Persisting the first default is what makes "the day you installed" a fact
 * rather than something recomputed each morning.
 */
function seeded(now: number): ProgramState {
  const fresh = defaultState(now);
  kv.set(STATE_KEY, JSON.stringify(fresh));
  return fresh;
}

/**
 * State off disk, or a seeded default.
 *
 * Anything unreadable is replaced rather than thrown. A corrupt preferences
 * blob should cost the user their history, not their ability to open the app.
 */
function readState(now: number): ProgramState {
  if (!schemaCurrent()) {
    // Stale or absent. Clear both program keys together so the day number and
    // the history can never come from different schema versions.
    kv.remove(STATE_KEY);
    kv.remove(LOGS_KEY);
    markSchemaCurrent();
    return seeded(now);
  }
  const raw = kv.getString(STATE_KEY);
  if (raw == null) return seeded(now);
  try {
    const parsed = JSON.parse(raw) as Partial<ProgramState>;
    const planLength: PlanLength = parsed.planLength === 42 ? 42 : 84;
    if (typeof parsed.startDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(parsed.startDate)) {
      return seeded(now);
    }
    return {
      planLength,
      startDate: parsed.startDate,
      // Clamped on read as well as on write: a positive offset stored by an
      // older build would otherwise accelerate the plan.
      progressionOffset: Math.min(Number(parsed.progressionOffset) || 0, 0),
      phase: parsed.phase === 'maintenance' ? 'maintenance' : 'program',
      focus: parsed.focus === 'calf' || parsed.focus === 'hip' ? parsed.focus : 'foot',
    };
  } catch (error) {
    console.warn('[program] stored state unreadable, starting fresh', error);
    return seeded(now);
  }
}

let state: ProgramState = readState(Date.now());

const stateSubscribers = new Set<() => void>();

function emitState(): void {
  for (const listener of stateSubscribers) listener();
}

export function subscribeState(listener: () => void): () => void {
  stateSubscribers.add(listener);
  return () => {
    stateSubscribers.delete(listener);
  };
}

function snapshotState(): ProgramState {
  return state;
}

export function programState(): ProgramState {
  return state;
}

/** Merge a change into the stored state and tell everyone watching. */
export function setProgramState(patch: Partial<ProgramState>): ProgramState {
  const next: ProgramState = {
    ...state,
    ...patch,
    progressionOffset: Math.min(patch.progressionOffset ?? state.progressionOffset, 0),
  };
  state = next;
  kv.set(STATE_KEY, JSON.stringify(next));
  emitState();
  return next;
}

/**
 * Begins the plan the user just chose, today.
 *
 * Called once, when onboarding finishes. The start date is today rather than
 * the install date: the plan the user was shown began when they agreed to it,
 * and a fortnight spent browsing before signing up must not arrive as two weeks
 * of missed days.
 */
export function startProgram(
  plan: Pick<ProgramState, 'planLength' | 'progressionOffset' | 'focus'>,
  now: number = Date.now(),
): ProgramState {
  return setProgramState({
    ...plan,
    startDate: toDateKey(new Date(now)),
    phase: 'program',
  });
}

export function useProgramState(): ProgramState {
  return useSyncExternalStore(subscribeState, snapshotState, snapshotState);
}

/**
 * Which day of the plan a moment falls on.
 *
 * `now` is a parameter rather than read inside, so the whole engine stays
 * testable without mocking the clock.
 */
export function currentDay(now: number = Date.now(), from: ProgramState = state): number {
  return dayNumberFor(from, toDateKey(new Date(now)));
}

/**
 * The day number the day log and the retest record file today under.
 *
 * `currentDay`, never below 1: the log and the retest table are keyed from day
 * 1, and a date before the start — which only a start date restored from
 * another device could produce — has nowhere else to go. The Plan tab maps its
 * days the same way, so a session finished from either screen lands on the
 * same entry.
 */
export function todayDayNumber(now: number = Date.now()): number {
  return Math.max(1, currentDay(now));
}

/** Whether the plan has run past its last block, whatever the stored phase says. */
export function pastPlanEnd(dayNumber: number, from: ProgramState = state): boolean {
  return dayNumber > lastDayOf(from.planLength);
}

/**
 * The phase a day belongs to.
 *
 * Derived from the day rather than trusted from storage, so a plan that ran
 * past its end while the app was closed is already in maintenance the next time
 * it opens instead of waiting for something to flip the flag.
 */
export function phaseFor(dayNumber: number, from: ProgramState = state): ProgramPhase {
  return from.phase === 'maintenance' || pastPlanEnd(dayNumber, from) ? 'maintenance' : 'program';
}

// ---------------------------------------------------------------------------
// Day logs
// ---------------------------------------------------------------------------

function readLogs(): Record<number, DayLog> {
  const raw = kv.getString(LOGS_KEY);
  if (raw == null) return {};
  try {
    const parsed = JSON.parse(raw) as Record<string, DayLog>;
    const valid: Record<number, DayLog> = {};
    for (const [key, value] of Object.entries(parsed)) {
      const day = Number(key);
      if (Number.isFinite(day) && value != null) valid[day] = value;
    }
    return valid;
  } catch (error) {
    console.warn('[program] stored day logs unreadable, ignoring', error);
    return {};
  }
}

const logs: Record<number, DayLog> = readLogs();

const logSubscribers = new Set<() => void>();

function subscribeLogs(listener: () => void): () => void {
  logSubscribers.add(listener);
  return () => {
    logSubscribers.delete(listener);
  };
}

/**
 * Bumped on every write so `useSyncExternalStore` sees a new snapshot.
 *
 * The log map is mutated in place rather than replaced, because half the engine
 * reads it synchronously; a version number is what makes that mutation visible
 * to React without handing every reader a fresh object each render.
 */
let logsVersion = 0;

function logsSnapshot(): number {
  return logsVersion;
}

/** A blank entry, so callers never have to null-check a day that exists. */
export function emptyLog(dayNumber: number, date: string): DayLog {
  return {
    dayNumber,
    date,
    painMorning: null,
    morningStretchDone: false,
    sessionCompleted: false,
    sessionEndedEarly: false,
    hoursOnFeet: null,
    exercisesDone: [],
  };
}

export function logFor(dayNumber: number): DayLog | undefined {
  return logs[dayNumber];
}

export function allLogs(): Readonly<Record<number, DayLog>> {
  return logs;
}

function saveLogs(): void {
  logsVersion += 1;
  kv.set(LOGS_KEY, JSON.stringify(logs));
  for (const listener of logSubscribers) listener();
}

export function restoreProgramStart(startDate: string): void {
  const local = Object.values(logs);
  for (const log of local) delete logs[log.dayNumber];
  for (const log of local) {
    const dayNumber = daysBetween(startDate, log.date) + 1;
    if (dayNumber >= 1) logs[dayNumber] = { ...log, dayNumber };
  }
  setProgramState({ startDate });
  if (local.length) saveLogs();
}

export function resetProgramState(): void {
  markSchemaCurrent();
  state = seeded(Date.now());
  kv.remove(LOGS_KEY);
  for (const day of Object.keys(logs)) delete logs[Number(day)];
  logsVersion += 1;
  emitState();
  for (const listener of logSubscribers) listener();
}

/** Write part of a day's entry, creating it if this is the first thing logged. */
export function writeLog(
  dayNumber: number,
  patch: Partial<Omit<DayLog, 'dayNumber' | 'date'>>,
  now: number = Date.now(),
  source?: 'restore',
): DayLog {
  const existing = logs[dayNumber] ?? emptyLog(dayNumber, toDateKey(new Date(now)));
  const next: DayLog = { ...existing, ...patch };
  // On the transition only. Both the player and Today's ticks write the day
  // repeatedly, and a completion counted once per write would inflate every
  // retention chart built on it.
  if (source !== 'restore' && next.sessionCompleted && !existing.sessionCompleted) {
    const block = blockFor(dayNumber, state.planLength);
    track('session_completed', {
      day: dayNumber,
      block: block?.index ?? 0,
      kind: kindFor(dayNumber),
      checkpoint: block?.retestDay === dayNumber,
    });
  }
  if (source !== 'restore' && next.morningStretchDone && !existing.morningStretchDone) {
    track('morning_stretch_done', { day: dayNumber });
  }
  logs[dayNumber] = next;
  saveLogs();
  return next;
}

/** Re-renders on any log write. The value is a version, not the data. */
export function useLogsVersion(): number {
  return useSyncExternalStore(subscribeLogs, logsSnapshot, logsSnapshot);
}

/** The calendar date a program day falls on, from the start date. */
export function dateKeyForDay(dayNumber: number, from: ProgramState = state): string {
  // Calendar arithmetic, not milliseconds: a day is 23 or 25 hours across a
  // daylight-saving change, and two day numbers would then share a date.
  const start = fromDateKey(from.startDate);
  return toDateKey(new Date(start.getFullYear(), start.getMonth(), start.getDate() + dayNumber - 1));
}

// ---------------------------------------------------------------------------
/**
 * The day's check-in: written once, then corrected in place.
 *
 * One per day, the way the pain apps people already use work (Hinge Health,
 * Sword, Kaia, Bearable): asked, answered, then shown as the day's answer with
 * a way to change it. It used to append, so "No pain today" tapped five times
 * was five zeros and the question never looked answered. A second answer now
 * replaces the first (a correction keeps the first one's time, because it is
 * about the same moment), and `painMorning` follows it: the plan adapts off
 * what they meant, not what they tapped first.
 *
 * "It hurts right now" later in the day is a different thing, `logFlare`.
 *
 * `painZones` tracks the newest reading, because it answers "where does it
 * hurt" in the present tense and the session offered next is built from it.
 */
export function logPain(
  dayNumber: number,
  score: number,
  zones: readonly string[] = [],
  now: number = Date.now(),
  question?: PainEntry['question'],
  source?: 'onboarding',
): DayLog {
  const existing = logs[dayNumber];
  const prior = entriesOf(existing);
  const index = prior.findIndex((entry) => entry.kind !== 'flare');
  const previous = prior[index];
  const asked = question ?? previous?.question;
  const beforeProgramme = previous && previous.at < (kv.getNumber('programme/start') ?? 0);
  const entry: PainEntry = {
    score,
    at: previous == null || beforeProgramme || (previous.at === 0 && question != null) ? now : previous.at,
    ...(asked != null ? { question: asked } : {}),
    ...(zones.length > 0 ? { zones: [...zones] } : {}),
  };
  const entries = index < 0 ? [...prior, entry] : prior.map((old, i) => (i === index ? entry : old));
  // That a check-in happened, and whether it was a correction. Never the score
  // or the zones — see the note at the top of `shared/lib/analytics`.
  track('checkin_logged', { day: dayNumber, entries_today: entries.length, kind: index < 0 ? 'checkin' : 'edit' });

  const onboardingMorning = source === 'onboarding' && previous == null ? true : undefined;
  const log = writeLog(dayNumber, { painEntries: entries, painMorning: score, painZones: [...zones], onboardingMorning }, now);
  // Straight up rather than after the debounce: a check-in answered from the
  // widget or just before the phone is locked is otherwise the one write that
  // never reaches the server that day.
  requestPlanPush();
  return log;
}

/** Two flares this close together are one flare said twice: the second
 * replaces the first. */
const FLARE_MERGE_MS = 10 * 60 * 1000;

/**
 * "It hurts right now": a reading taken to get help, any time of day.
 *
 * Kept with the day's readings so Progress and the "now" figures see it, but
 * never as the day's check-in: it does not touch `painMorning`, the streak or
 * the plan's settling. Two within ten minutes are one, corrected.
 */
export function logFlare(
  dayNumber: number,
  score: number,
  zones: readonly string[] = [],
  now: number = Date.now(),
): DayLog {
  const existing = logs[dayNumber];
  const prior = entriesOf(existing);
  const last = prior[prior.length - 1];
  const merge = last?.kind === 'flare' && now - last.at < FLARE_MERGE_MS;
  const entry: PainEntry = { score, at: now, kind: 'flare', ...(zones.length > 0 ? { zones: [...zones] } : {}) };
  const entries = merge ? [...prior.slice(0, -1), entry] : [...prior, entry];
  track('checkin_logged', { day: dayNumber, entries_today: entries.length, kind: 'flare' });
  const log = writeLog(
    dayNumber,
    { painEntries: entries, painMorning: existing?.painMorning ?? null, painZones: [...zones] },
    now,
  );
  requestPlanPush();
  return log;
}

/** A log's readings, with one written before readings were a list back-filled. */
function entriesOf(log: DayLog | undefined): PainEntry[] {
  if (log?.painEntries?.length) return log.painEntries;
  if (log?.painMorning != null) return [{ score: log.painMorning, at: 0 }];
  return [];
}

/** Development only (`?resetCheckIn`): today's check-in unanswered again,
 * its flares kept, so the first answer of a day can be tried over. */
export function devClearCheckIn(dayNumber: number): void {
  if (!__DEV__) return;
  const existing = logs[dayNumber];
  if (existing == null) return;
  const flares = entriesOf(existing).filter((entry) => entry.kind === 'flare');
  writeLog(dayNumber, { painEntries: flares, painMorning: null, painZones: [] });
}

/** The day's check-in, or null when it has not been answered. */
export function checkInOn(dayNumber: number): PainEntry | null {
  return entriesOf(logs[dayNumber]).find((entry) => entry.kind !== 'flare') ?? null;
}

/**
 * The first check-in on file and the day it was made, or null. The onboarding's
 * morning number is the first one, so "Day 1: 6 → today: 5" reads off it.
 */
export function firstCheckIn(): { day: number; score: number } | null {
  const days = Object.keys(logs)
    .map(Number)
    .sort((a, b) => a - b);
  for (const day of days) {
    const entry = checkInOn(day);
    if (entry != null) return { day, score: entry.score };
  }
  return null;
}

/** The newest check-in before `dayNumber`, or null: what today is read against. */
export function checkInBefore(dayNumber: number): { day: number; score: number } | null {
  const days = Object.keys(logs)
    .map(Number)
    .filter((day) => day < dayNumber)
    .sort((a, b) => b - a);
  for (const day of days) {
    const entry = checkInOn(day);
    if (entry != null) return { day, score: entry.score };
  }
  return null;
}

/** The day's last "it hurts right now", or null. */
export function lastFlareOn(dayNumber: number): PainEntry | null {
  const flares = entriesOf(logs[dayNumber]).filter((entry) => entry.kind === 'flare');
  return flares[flares.length - 1] ?? null;
}

// Derived history
// ---------------------------------------------------------------------------

/**
 * Logged morning pain for a day, or null.
 *
 * Only what the user actually entered. The engine treats null as "unknown" and
 * never as zero — assuming no pain because nobody logged any is how an app ends
 * up congratulating someone on a morning they could not walk.
 */
export function painOn(dayNumber: number): number | null {
  return logs[dayNumber]?.painMorning ?? null;
}

/**
 * The most recent reading for a day, or null.
 *
 * Distinct from `painOn`, which is the morning. This is the one to show when
 * saying how the foot is *now* — after an evening check-in the morning figure
 * is history, and quoting it back would tell somebody their foot hurts when
 * they have just said it stopped.
 */
export function painLatestOn(dayNumber: number): number | null {
  const entries = logs[dayNumber]?.painEntries;
  if (entries != null && entries.length > 0) return entries[entries.length - 1].score;
  // Written before check-ins were a list. Its single reading is both the first
  // and the last one there is.
  return logs[dayNumber]?.painMorning ?? null;
}

/**
 * Before this hour a check-in is about the first steps out of bed; after it,
 * about the day. Only the first kind feeds the goals and the weekly means — a
 * foot at nine in the evening says how the day went, not how the morning was.
 */
export const FIRST_STEP_CUTOFF_HOUR = 12;

/** Whether a check-in made at `at` is a first-step reading. */
export function isFirstStepTime(at: number): boolean {
  return new Date(at).getHours() < FIRST_STEP_CUTOFF_HOUR;
}

export function firstStepOn(dayNumber: number): number | null {
  const log = logs[dayNumber];
  if (log == null) return null;
  const entries = log.painEntries;
  if (entries == null || entries.length === 0) return log.painMorning ?? null;
  const morning = entries.find((entry) =>
    entry.kind !== 'flare' && (entry.question == null ? entry.at === 0 || isFirstStepTime(entry.at) : entry.question === 'firstSteps'),
  );
  return morning?.score ?? null;
}

/** Every check-in made on a day, oldest first. */
export function painEntriesOn(dayNumber: number): readonly PainEntry[] {
  return entriesOf(logs[dayNumber]);
}

/**
 * Mean logged pain over the days before `dayNumber`, or null.
 *
 * Skips days with no entry rather than treating them as zero, and returns null
 * when fewer than `minimum` real readings fall in the window — an average of one
 * day is not an average.
 */
export function painAverage(dayNumber: number, window: number, minimum = 3): number | null {
  let sum = 0;
  let count = 0;
  for (let day = Math.max(1, dayNumber - window); day < dayNumber; day += 1) {
    const pain = firstStepOn(day);
    if (pain != null) {
      sum += pain;
      count += 1;
    }
  }
  return count >= minimum ? sum / count : null;
}

/** How many days back the last completed session was, from `dayNumber`. */
export function daysSinceLastSession(dayNumber: number): number {
  for (let day = dayNumber - 1; day >= 1; day -= 1) {
    if (logs[day]?.sessionCompleted === true) return dayNumber - day;
  }
  // Nothing logged at all: the distance is however far into the plan they are,
  // which on day 1 is zero rather than infinity.
  return dayNumber - 1;
}

/** Hours on feet logged for a day, or null. */
export function hoursOnFeetOn(dayNumber: number): number | null {
  return logs[dayNumber]?.hoursOnFeet ?? null;
}

/**
 * The user's ordinary day, in hours on their feet.
 *
 * A median over what has been logged, so one airport day does not raise the
 * baseline it is supposed to be measured against. Null until there is enough to
 * be a baseline at all.
 */
export function hoursBaseline(dayNumber: number, window = 28, minimum = 5): number | null {
  const values: number[] = [];
  for (let day = Math.max(1, dayNumber - window); day < dayNumber; day += 1) {
    const hours = hoursOnFeetOn(day);
    if (hours != null) values.push(hours);
  }
  if (values.length < minimum) return null;
  values.sort((a, b) => a - b);
  const middle = Math.floor(values.length / 2);
  return values.length % 2 === 0 ? (values[middle - 1] + values[middle]) / 2 : values[middle];
}

/**
 * When this person usually finishes a session, minutes past midnight.
 *
 * A median over the completion stamps of the last three weeks, so one late
 * night does not move it. Null until there are enough to be a habit — five
 * sessions is the floor, below which "usually" would be a guess.
 *
 * What it is for: the session reminder used to land a quarter of an hour
 * after waking for everyone, including the people who always train at lunch.
 */
export function usualSessionMinute(dayNumber: number, window = 21, minimum = 5): number | null {
  const minutes: number[] = [];
  for (let day = Math.max(1, dayNumber - window); day < dayNumber; day += 1) {
    const at = logs[day]?.completedAt;
    if (at == null) continue;
    const d = new Date(at);
    minutes.push(d.getHours() * 60 + d.getMinutes());
  }
  if (minutes.length < minimum) return null;
  minutes.sort((a, b) => a - b);
  const middle = Math.floor(minutes.length / 2);
  return minutes.length % 2 === 0
    ? Math.round((minutes[middle - 1] + minutes[middle]) / 2)
    : minutes[middle];
}
