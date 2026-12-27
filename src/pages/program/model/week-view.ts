import {
  PROGRAM,
  dayNumberFor,
  programState,
  type PlanDay,
  type ProgramDay,
} from '@/entities/program';

/**
 * The old program's day shape, which the card and the player still take.
 *
 * The block is the fixed program's for that date, kept so anything still
 * reading it (the player's load notes, the retest's block index) gets a
 * sensible answer; the week decides everything the user actually sees.
 */
export function asProgramDay(day: PlanDay): ProgramDay {
  const n = Math.max(1, dayNumberFor(programState(), day.date));
  return {
    index: n - 1,
    day: n,
    kind: day.type === 'test' || day.type === 'rest' ? 'recovery' : day.type,
    minutes: day.minutes,
    checkpoint: day.type === 'test',
    block: PROGRAM[n - 1]?.block ?? PROGRAM[PROGRAM.length - 1]?.block ?? 1,
  };
}
