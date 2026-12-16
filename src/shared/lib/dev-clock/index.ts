import { kv } from '@/shared/lib/storage';

/**
 * Development only: the app's clock moved on by whole days, so Day 2 and the
 * morning score can be seen on a simulator without changing the system date.
 *
 * `walkito.dev://?devDayOffset=<n>` sets the offset, `?advanceDay` adds one
 * (`app/providers/dev-links.ts`). The offset is kept in the store, so a
 * relaunch keeps the day. Every function here does nothing unless `__DEV__`,
 * which a release bundle folds away: a store build never moves its clock.
 */
const KEY = 'dev/day-offset';
const HOUR_KEY = 'dev/hour-shift-ms';
const DAY_MS = 86_400_000;

let offsetDays = 0;
/** Within the day: the shift that put the clock at the hour asked for. */
let hourShiftMs = 0;
let installed = false;

function install(): void {
  if (installed) return;
  installed = true;
  const RealDate = Date;
  class ShiftedDate extends RealDate {
    constructor(...args: unknown[]) {
      if (args.length === 0) super(RealDate.now() + offsetDays * DAY_MS + hourShiftMs);
      else super(...(args as ConstructorParameters<typeof Date>));
    }
    static now(): number {
      return RealDate.now() + offsetDays * DAY_MS + hourShiftMs;
    }
  }
  globalThis.Date = ShiftedDate as unknown as DateConstructor;
}

/** Brings back the offset a previous launch left, before any store reads the time. */
export function restoreDevClock(): void {
  if (!__DEV__) return;
  const stored = kv.getNumber(KEY) ?? 0;
  const hours = kv.getNumber(HOUR_KEY) ?? 0;
  if (stored === 0 && hours === 0) return;
  offsetDays = stored;
  hourShiftMs = hours;
  install();
}

/** Sets the offset in whole days (0 puts the real day back). Returns it. */
export function setDevDayOffset(days: number): number {
  if (!__DEV__) return 0;
  offsetDays = Math.max(0, Math.min(400, Math.round(days)));
  kv.set(KEY, offsetDays);
  install();
  return offsetDays;
}

/**
 * Puts the clock at `hour:00` of the day it is on (`?devHour=9`), so the
 * morning's screens can be seen in the evening. `null` puts the real hour back.
 */
export function setDevHour(hour: number | null): void {
  if (!__DEV__) return;
  install();
  if (hour == null) {
    hourShiftMs = 0;
  } else {
    hourShiftMs = 0;
    const now = new Date();
    const minutesOfDay = now.getHours() * 60 + now.getMinutes();
    hourShiftMs = (Math.max(0, Math.min(23, Math.round(hour))) * 60 - minutesOfDay) * 60_000;
  }
  kv.set(HOUR_KEY, hourShiftMs);
}

/** One day on. */
export function advanceDevDay(): number {
  return setDevDayOffset(offsetDays + 1);
}

export function devDayOffset(): number {
  return __DEV__ ? offsetDays : 0;
}
