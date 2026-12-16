import { useLayoutEffect, useRef } from 'react';

import { WAKE_DEFAULT_MINUTES } from '../../../model/story';
import { equipmentEnd } from '../../model/equipment';
import { listOf } from '../../model/flow';
import { wakeGiven } from '../../model/outcome';
import { daysOf, minutesOf } from '../../model/rhythm';
import type { V3Answer, V3Answers } from '../../model/steps';
import type { V3StepProps } from '../step-props';

export function wakeMinutesOf(answers: V3Answers): number {
  return wakeGiven(answers) ?? WAKE_DEFAULT_MINUTES;
}

export function morningPatch(answers: V3Answers, notify: 'yes' | 'no') {
  return { wake: String(wakeMinutesOf(answers)), notify };
}

export function weekPatch(answers: V3Answers) {
  return {
    planDays: [daysOf(answers)],
    planMinutes: [minutesOf(answers)],
    equipment: equipmentEnd(listOf(answers.equipment)).answer,
  };
}

export function useHabitAnswers({ answers, setAnswer, next, busy }: V3StepProps) {
  const latest = useRef(answers);
  const sent = useRef(false);
  useLayoutEffect(() => {
    latest.current = answers;
    sent.current = false;
  }, [answers]);

  const change = (key: 'wake' | 'planDays' | 'planMinutes' | 'equipment', value: V3Answer) => {
    if (busy || sent.current) return;
    latest.current = { ...latest.current, [key]: value };
    setAnswer(value, key);
  };

  const submit = (patch: V3Answers) => {
    if (busy || sent.current) return;
    sent.current = true;
    next(patch);
  };

  return { latest, change, submit };
}
