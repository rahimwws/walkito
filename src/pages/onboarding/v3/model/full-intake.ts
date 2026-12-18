import { zonesIn } from '../../model/pain-areas';
import { applies, landingIndex, listOf } from './flow';
import { pauseMovement, resumeAnswers } from './intake-screens';
import type { V3SavedProgress } from './progress';
import { handsOff, hurts, V3_STEPS, type V3Answers, type V3Step } from './steps';

const noMovement = (answers: V3Answers) => pauseMovement(answers) || answers.motionStopped === 'yes';

export function homeZones(answers: V3Answers) {
  return [...new Set(zonesIn(answers.pain).map((zone) => zone === 'ankle' ? 'inner_ankle' : zone))];
}

export const FULL_INTAKE: readonly V3Step[] = V3_STEPS.map((step) => {
  switch (step.key) {
    case 'safety':
      return { ...step, skipWhen: undefined };
    case 'hands-on':
      return { ...step, skipWhen: noMovement };
    case 'toe':
    case 'bunion':
    case 'first-move':
      return { ...step, skipWhen: (answers) => noMovement(answers) || handsOff(answers) };
    case 'reward':
      return { ...step, skipWhen: (answers) => pauseMovement(answers) || handsOff(answers) };
    default:
      return step;
  }
});

export function resumeFullIntake(saved: V3SavedProgress) {
  const key = saved.panel ?? saved.step;
  const answers = resumeAnswers(key, saved.answers);
  const index = landingIndex(FULL_INTAKE, key, answers);
  if (index == null) return null;
  for (let i = 1; i < index; i++) {
    const step = FULL_INTAKE[i];
    if (!applies(step, answers)) continue;
    if (step.key === 'morningPain' && hurts(answers) && !answers.morningPain) return { index: i, answers };
    if (step.key === 'wake' && answers.wake == null) return { index: i, answers };
    if (['pain', 'side', 'duration', 'safety', 'goals', 'role', 'day', 'runner', 'hands-on', 'toe', 'bunion', 'source'].includes(step.key)
      && !listOf(answers[step.key]).length) return { index: i, answers };
    if (saved.panel != null && step.key === 'notify' && answers.notify == null) return { index: i, answers };
    if (saved.panel != null && step.key === 'planDays') return { index: i, answers };
  }
  return { index, answers };
}
