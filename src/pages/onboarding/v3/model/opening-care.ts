import { MORNING_PAIN_SEED, morningPainOf } from '../../model/journey';
import { NO_PAIN, zonesIn } from '../../model/pain-areas';
import { listOf } from './flow';
import { V3_QUESTIONS } from './questions';
import type { V3Answers } from './steps';

export function openingCareOf(answers: V3Answers) {
  const pain = listOf(answers.pain);
  const noPain = pain.length === 1 && pain[0] === NO_PAIN;
  const zones = zonesIn(answers.pain);
  const sore = zones.length > 0;
  const side = sore ? V3_QUESTIONS.side.options.find((option) => option.value === listOf(answers.side)[0]) : undefined;
  const duration = sore ? V3_QUESTIONS.duration.options.find((option) => option.value === listOf(answers.duration)[0]) : undefined;
  const score = sore ? morningPainOf(answers) : null;
  return { zones, noPain, side, duration, score };
}

export function touchMorning(score: number | null): number {
  return score ?? MORNING_PAIN_SEED;
}
