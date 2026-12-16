import { useT } from '@/shared/lib/i18n';
import type { FluentName } from '@/shared/ui/fluent-icon';

import { selectedChoice } from '../../model/everyday-care';
import { V3_QUESTIONS } from '../../model/questions';
import { AnswerRow, Question } from '../question';
import type { V3StepProps } from '../step-props';

const icons: Record<string, FluentName> = {
  sit8: 'couch',
  sit4: 'briefcase',
  feet: 'leg',
  new: 'seedling',
  casual: 'runningShoe',
  regular: 'personRunning',
  racing: 'bullseye',
  serious: 'fire',
};

export function RoleStep(page: V3StepProps) {
  const t = useT();
  const key = page.panel === 'runner' || page.panel === 'day' ? page.panel : 'role';
  const question = V3_QUESTIONS[key];
  return (
    <Question page={page} title={key === 'role' ? t('v3.intake.role') : question.title(t)}>
      {question.options.map(({ value, label, emoji, caption }) => (
        <AnswerRow
          key={value}
          icon={emoji ?? icons[value]}
          label={key === 'role' && (value === 'both' || value === 'feet') ? t(`v3.intake.role.${value}`) : label(t)}
          caption={caption?.(t)}
          selected={selectedChoice(page.answers, key) === value}
          onPress={() => page.next({ [key]: [value] })}
        />
      ))}
    </Question>
  );
}
