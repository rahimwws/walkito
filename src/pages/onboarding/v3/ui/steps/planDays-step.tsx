import { useT } from '@/shared/lib/i18n';
import { toggleOption } from '@/shared/ui/v3/option-card';

import { listOf } from '../../model/flow';
import { V3_QUESTIONS } from '../../model/questions';
import { Action, AnswerRow, Question } from '../question';
import type { V3StepProps } from '../step-props';
import { useHabitAnswers, weekPatch } from './plan-habit';

export function PlanDaysStep(page: V3StepProps) {
  const t = useT();
  const { latest, change, submit } = useHabitAnswers(page);
  const selected = listOf(page.answers.equipment);
  const question = V3_QUESTIONS.equipment;
  const toggle = (value: string) => {
    const updated = toggleOption(listOf(latest.current.equipment), value, { multi: true, exclusive: 'none' });
    if (!updated) return;
    change('equipment', updated);
  };
  return (
    <Question
      page={page}
      title={question.title(t)}
      footer={<Action label={t('v3.chrome.next')} onPress={() => submit(weekPatch(latest.current))} />}>
      {question.options.map(({ value, label }) => (
        <AnswerRow key={value} label={label(t)} multi selected={selected.includes(value)} onPress={() => toggle(value)} />
      ))}
    </Question>
  );
}
