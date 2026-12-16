import { activityBranch } from './everyday-care';
import { hurts, type V3Answers, type V3StepKey } from './steps';

export type Panel = V3StepKey;

export function panelsFor(step: V3StepKey, answers: V3Answers): Panel[] {
  switch (step) {
    case 'pain':
      return hurts(answers) ? ['pain', 'side'] : ['pain'];
    case 'starting-point':
      return hurts(answers) ? ['duration', 'starting-point'] : ['starting-point'];
    case 'tried':
      return hurts(answers) ? ['tried', 'proof-research'] : ['proof-research'];
    case 'role': {
      const followUp = activityBranch(answers);
      return followUp ? ['role', followUp] : ['role'];
    }
    case 'toe':
      return ['toe', 'bunion'];
    case 'planDays':
      return ['equipment'];
    default:
      return [step];
  }
}
