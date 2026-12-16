import type { RailStopV3 } from './rail-v3';

/** One step of the timeline: when it happens, and what the store does then. */
export type DawnStep = { key: string; when: string; text: string };

const SAME_DAY = (a: number, b: number) => new Date(a).toDateString() === new Date(b).toDateString();

/**
 * The chosen plan's dates as the Dawn timeline's steps, at most three. Each
 * step's `when` is `today` for a date that falls on the day the page is read,
 * and the date written by `format` otherwise. The words and figures are the
 * rail's own, which are the store's.
 */
export function dawnSteps(stops: readonly RailStopV3[], now: number, today: string, format: (at: number) => string): DawnStep[] {
  return stops.slice(0, 3).map((stop, i) => ({
    key: `${i}-${stop.icon}`,
    when: SAME_DAY(stop.at, now) ? today : format(stop.at),
    text: stop.text,
  }));
}
