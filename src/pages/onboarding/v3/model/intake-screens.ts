import { IN_SESSION_STOP_PAIN } from '@/entities/program';

import { morningPainOf } from '../../model/journey';

import { answered, applies, landingIndex, listOf } from './flow';
import {
  V3_SEED,
  V3_STEPS,
  answersAfter,
  handsOff,
  hurts,
  safetyFlagged,
  type V3Answer,
  type V3Answers,
  type V3Step,
  type V3StepKey,
} from './steps';

const GROUPS = [
  ['welcome'],
  ['pain', 'side'],
  ['morningPain'],
  ['starting-point', 'duration'],
  ['safety'],
  ['tried', 'proof-research'],
  ['hands-on'],
  ['first-move'],
  ['reward'],
  ['goals'],
  ['role', 'day', 'runner'],
  ['toe', 'bunion'],
  ['name'],
  ['wake', 'notify'],
  ['planDays', 'equipment'],
  ['source'],
  ['plan-reveal', 'building'],
] as const satisfies readonly (readonly V3StepKey[])[];

export const INTAKE_SEED: V3Answers = { planDays: V3_SEED.planDays, planMinutes: V3_SEED.planMinutes };
const definitions = new Map(V3_STEPS.map((step) => [step.key, step]));

export function pauseMovement(answers: V3Answers): boolean {
  return safetyFlagged(answers) || (hurts(answers) && (morningPainOf(answers) ?? 0) >= IN_SESSION_STOP_PAIN);
}

export const INTAKE_SCREENS: readonly V3Step[] = GROUPS.map(([key]) => {
  const step = definitions.get(key)!;
  switch (key) {
    case 'safety':
    case 'tried':
      return { ...step, skipWhen: undefined };
    case 'hands-on':
      return { ...step, skipWhen: (answers) => pauseMovement(answers) || answers.motionStopped === 'yes' };
    case 'first-move':
    case 'toe':
      return { ...step, skipWhen: (answers) => pauseMovement(answers) || handsOff(answers) || answers.motionStopped === 'yes' };
    case 'reward':
      return { ...step, skipWhen: (answers) => pauseMovement(answers) || handsOff(answers) };
    case 'source':
      return { ...step, optional: true };
    default:
      return step;
  }
});

export function screenIndex(key: string): number {
  return GROUPS.findIndex((group) => group.some((id) => id === key));
}

export function resumeAnswers(key: string, answers: V3Answers): V3Answers {
  const given = { ...INTAKE_SEED, ...answers };
  if (['pain', 'side', 'morningPain'].includes(key) && given.morningPain === V3_SEED.morningPain && given.morningConfirmed !== 'yes') {
    delete given.morningPain;
  }
  return given;
}

export function resumeScreen(key: string, answers: V3Answers): number | null {
  const screen = INTAKE_SCREENS[screenIndex(key)];
  if (screen == null) return null;
  if (['hands-on', 'first-move', 'toe'].includes(screen.key) && !listOf(answers.safety).length) return screenIndex('safety');
  return landingIndex(INTAKE_SCREENS, screen.key, answers);
}

export function screenQuestions(index: number, answers: V3Answers): V3Step[] {
  return GROUPS[index]
    .map((key) => definitions.get(key)!)
    .filter((step) => step.key === 'notify' || step.key === 'safety' || applies(step, answers));
}

export function screenAnswered(index: number, answers: V3Answers): boolean {
  const screen = INTAKE_SCREENS[index];
  if (screen.optional) return true;
  if (screen.key === 'toe') return Array.isArray(answers.toe) && Array.isArray(answers.bunion);
  return screenQuestions(index, answers).every((question) => answered(question, answers));
}

export function intakeAnswer(answers: V3Answers, key: string, value: V3Answer): V3Answers {
  const given = answersAfter(key === 'morningPain' ? { ...answers, morningConfirmed: 'yes' } : answers, key, value);
  if (key !== 'safety' && key !== 'morningPain' && key !== 'hands-on') return given;
  if (!pauseMovement(given) && !handsOff(given)) return given;
  const revised: Record<string, V3Answer> = { ...given };
  for (const field of ['firstMove', 'toe', 'bunion']) delete revised[field];
  return revised;
}
