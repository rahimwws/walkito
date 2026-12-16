import { useT } from '@/shared/lib/i18n';
import { ChoiceRow } from '@/shared/ui/ref-kit';

import { listOf } from '../../model/flow';
import { V3_QUESTIONS } from '../../model/questions';
import { Question } from '../question';
import type { V3StepProps } from '../step-props';

export function DurationStep(page: V3StepProps) {
  const t = useT();
  return (
    <Question page={page} title={t('onboarding.duration.title')}>
      {V3_QUESTIONS.duration.options.map(({ value, label, emoji }) => (
        <ChoiceRow
          key={value}
          icon={emoji ?? 'calendar'}
          label={label(t)}
          selected={listOf(page.answer).includes(value)}
          onPress={() => page.next({ duration: [value] })}
        />
      ))}
    </Question>
  );
}
