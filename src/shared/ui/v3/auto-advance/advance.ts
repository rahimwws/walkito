/**
 * A single choice moving on by itself, as a small state machine. Pure, and
 * tested; `useV3AutoAdvance` gives it timers.
 *
 * - A pick starts the wait. A second pick inside the wait starts it again
 *   (she changed her mind; the first answer does not go).
 * - A repeat tap skips a pending wait. After Back the answer remains, but
 *   there is no timer, so the tap starts a new wait.
 * - Somebody using a screen reader never moves on by themselves: they have
 *   to be able to read the answer and its reply, and they press Continue.
 */
export type AdvanceInput = { multi: boolean; screenReader: boolean };

/** Whether the screen moves on by itself after a pick. */
export function advancesByItself({ multi, screenReader }: AdvanceInput): boolean {
  return !multi && !screenReader;
}

/** Whether the Continue button is on the screen: for any number of answers, and for a screen reader. */
export function showsContinue({ multi, screenReader }: AdvanceInput): boolean {
  return multi || screenReader;
}

export type PickResult = 'wait' | 'skip';

/** What a tap on `value` does when `chosen` is already the answer. */
export function pickResult(chosen: readonly string[], value: string, pending: boolean): PickResult {
  return pending && chosen.length === 1 && chosen[0] === value ? 'skip' : 'wait';
}
