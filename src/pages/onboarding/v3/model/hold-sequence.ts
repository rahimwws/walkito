/**
 * The first move's timer: three holds with a rest between, as one clock.
 * Pure, and tested; the screen draws it.
 *
 * Ten seconds a hold is the protocol of the plantar-stretch study the move
 * comes from; the taste is three of them, forty seconds in all (spec C16).
 */

export const HOLDS = 3;
export const HOLD_MS = 10_000;
export const REST_MS = 5_000;

export type MovePhase = { kind: 'hold' | 'rest'; /** The hold this is, or the one it follows, from 1. */ n: number; start: number; end: number };

/** Hold, rest, hold, rest, hold. */
export const PHASES: readonly MovePhase[] = Array.from({ length: HOLDS * 2 - 1 }, (_, i) => {
  const kind = i % 2 === 0 ? 'hold' : 'rest';
  const start = Math.floor((i + 1) / 2) * HOLD_MS + Math.floor(i / 2) * REST_MS;
  return { kind, n: Math.floor(i / 2) + 1, start, end: start + (kind === 'hold' ? HOLD_MS : REST_MS) };
});

export const TOTAL_MS = PHASES[PHASES.length - 1].end;

export type MoveState = {
  /** The whole sequence has run. */
  done: boolean;
  phase: 'hold' | 'rest';
  n: number;
  /** Whole seconds left in this phase, 10 down to 1 (never 0 before the end). */
  secondsLeft: number;
  /** Holds finished so far. */
  holdsDone: number;
  /** The ring's arc, 0 to 1: a hold empties it, a rest refills it. */
  ring: number;
};

export function moveAt(elapsedMs: number): MoveState {
  const elapsed = Math.min(Math.max(Number.isFinite(elapsedMs) ? elapsedMs : 0, 0), TOTAL_MS);
  const holdsDone = PHASES.filter((phase) => phase.kind === 'hold' && elapsed >= phase.end).length;
  if (elapsed >= TOTAL_MS) return { done: true, phase: 'hold', n: HOLDS, secondsLeft: 0, holdsDone, ring: 0 };
  const phase = PHASES.find((candidate) => elapsed < candidate.end) ?? PHASES[PHASES.length - 1];
  const length = phase.end - phase.start;
  const through = (elapsed - phase.start) / length;
  return {
    done: false,
    phase: phase.kind,
    n: phase.n,
    secondsLeft: Math.max(Math.ceil((phase.end - elapsed) / 1000), 1),
    holdsDone,
    ring: phase.kind === 'hold' ? 1 - through : through,
  };
}

/**
 * The ring's arc at a moment, for the UI thread: the same as `moveAt(...).ring`
 * from arithmetic alone. A hold empties the ring, a rest refills it.
 */
export function ringAt(elapsedMs: number): number {
  'worklet';
  if (!(elapsedMs > 0) || elapsedMs >= 40_000) return elapsedMs >= 40_000 ? 0 : 1;
  const into = elapsedMs % 15_000;
  return into < 10_000 ? 1 - into / 10_000 : (into - 10_000) / 5_000;
}

/** Where the clock goes back to when the app comes back from the background: the start of the phase it was in. */
export function resumeFrom(elapsedMs: number): number {
  const elapsed = Math.min(Math.max(elapsedMs, 0), TOTAL_MS);
  const phase = PHASES.find((candidate) => elapsed < candidate.end);
  return phase?.start ?? TOTAL_MS;
}

/** The seconds a screen reader is told the time left at. */
export function announcesAt(secondsLeft: number): boolean {
  return secondsLeft === 10 || secondsLeft === 5 || secondsLeft <= 3;
}

export type MoveOutcome = 'done' | 'ended_early' | 'skipped';

/** What leaving the move was: all three holds, some of them, or none. */
export function moveOutcome(holdsDone: number, ended: boolean): MoveOutcome {
  if (holdsDone >= HOLDS) return 'done';
  return ended && holdsDone >= 1 ? 'ended_early' : 'skipped';
}

/** What the answers keep (`story.moved`): she did the move if at least one hold was finished. */
export function moveAnswer(outcome: MoveOutcome): 'done' | 'skipped' {
  return outcome === 'skipped' ? 'skipped' : 'done';
}
