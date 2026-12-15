import { IN_SESSION_STOP_PAIN } from '@/entities/program';
import type { Key } from '@/shared/lib/i18n';

import { morningPainOf, safetyPlan } from '../../model/journey';
import { safetyOutcome } from './pain-block';
import type { V3Answers } from './steps';

const TRIED_FEEDBACK: Readonly<Record<string, Key>> = {
  insoles: 'planAnswers.insoles',
  stretching: 'planAnswers.stretching',
  shoes: 'planAnswers.shoes',
  rest: 'planAnswers.rest',
  physio: 'planAnswers.physio',
};

export function triedFeedback(selected: readonly string[]): Key | null {
  const last = selected.at(-1);
  return last != null && Object.prototype.hasOwnProperty.call(TRIED_FEEDBACK, last) ? TRIED_FEEDBACK[last] : null;
}

export function safetyFeedback(answers: V3Answers, selected: readonly string[]) {
  const morning = morningPainOf(answers);
  const high = morning != null && morning >= IN_SESSION_STOP_PAIN;
  const flagged = selected.some((value) => value !== 'none');
  const { protectFeet } = safetyPlan({ safety: [...selected] });
  const outcome = safetyOutcome(selected);
  return {
    outcome,
    protectFeet,
    skip: high || flagged,
    high,
  };
}
