import { HOLD_MS, REST_MS, TOTAL_MS, moveAt } from '../../model/hold-sequence';
import { sampleExit, sampleResult, type SampleExit } from '../../model/sample-care';
import { handsOff, type V3Answers } from '../../model/steps';

export function canStretch(answers: V3Answers) {
  return Array.isArray(answers.safety) && answers.safety.includes('none')
    && !handsOff(answers) && sampleResult(answers) !== 'stopped';
}

export function stretchFrame(ms: number) {
  const state = moveAt(ms);
  const holding = !state.done && state.phase === 'hold';
  return {
    ...state,
    holding,
    image: holding ? 2 : 0,
    left: Math.max(0, Math.ceil((TOTAL_MS - ms) / 1000)),
  };
}

export function stretchEntry(ms: number) {
  'worklet';
  const into = ms % (HOLD_MS + REST_MS);
  return Math.min(1, into / 900);
}

export function finishStretch(reason: SampleExit, ms: number): ReturnType<typeof sampleExit> {
  const { patch, event } = sampleExit(reason, ms);
  return { event, patch: { ...patch, sampleHolds: String(event.holds) } };
}
