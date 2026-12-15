import { moveAt, type MoveOutcome } from './hold-sequence';
import { handsOff, safetyFlagged, type V3Answers } from './steps';

export type SampleExit = 'skip' | 'stop' | 'pain' | 'elapsed';
type SampleResult = 'skipped' | 'tried' | 'stopped' | 'done';

export function sampleExit(reason: SampleExit, elapsedMs: number): {
  patch: V3Answers;
  event: { outcome: MoveOutcome; holds: number };
} {
  const { done, holdsDone } = moveAt(elapsedMs);
  if (reason === 'skip') return { patch: { firstMove: 'skipped' }, event: { outcome: 'skipped', holds: 0 } };
  if (reason === 'elapsed' && done) return { patch: { firstMove: 'done' }, event: { outcome: 'done', holds: holdsDone } };
  return {
    patch: reason === 'pain' ? { firstMove: 'stopped', motionStopped: 'yes' } : { firstMove: 'tried' },
    event: { outcome: 'ended_early', holds: holdsDone },
  };
}

export function sampleResult(answers: V3Answers): SampleResult {
  const result = Array.isArray(answers.firstMove) ? answers.firstMove[0] : answers.firstMove;
  if (answers.motionStopped === 'yes' || result === 'stopped' || safetyFlagged(answers) || Number(answers.morningPain) >= 6) return 'stopped';
  if (handsOff(answers)) return 'skipped';
  return result === 'done' || result === 'tried' ? result : 'skipped';
}
