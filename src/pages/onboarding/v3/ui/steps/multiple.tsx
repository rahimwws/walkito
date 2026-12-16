import { useRef } from 'react';
import { Text } from 'react-native';

import { useT } from '@/shared/lib/i18n';
import type { FluentName } from '@/shared/ui/fluent-icon';
import { toggleOption } from '@/shared/ui/v3/option-card';

import { listOf } from '../../model/flow';
import { V3_QUESTIONS } from '../../model/questions';
import { Action, AnswerRow, Question, text } from '../question';
import type { V3StepProps } from '../step-props';

const icons: Record<string, FluentName> = {
  mornings: 'sunrise',
  walk: 'leg',
  shift: 'briefcase',
  runs: 'runningShoe',
  shoes: 'sandal',
  evenings: 'moon',
  insoles: 'foot',
  stretching: 'stretch',
  rest: 'rest',
  physio: 'healthWorker',
};

export function Multiple({ page, onSubmit, notice }: { page: V3StepProps; onSubmit?: (values: string[]) => void; notice?: string }) {
  const t = useT();
  const key = page.panel === 'goals' || page.panel === 'safety' ? page.panel : 'tried';
  const question = V3_QUESTIONS[key];
  const selected = listOf(page.answer).filter((value) => value !== 'none');
  const latest = useRef(selected);
  latest.current = selected;
  const none = question.options.find((option) => option.value === 'none');
  const submit = () => {
    const values = latest.current.length ? latest.current : ['none'];
    if (onSubmit) onSubmit(values);
    else page.next({ [key]: values });
  };
  const title = key === 'goals' ? question.title(t) : t(`onboarding.${key}.title`);
  const cta = key === 'goals' ? t('story.goals.cta') : !selected.length && none ? none.label(t) : t('v3.chrome.next');
  return (
    <Question page={page} title={title} footer={<Action label={cta} onPress={submit} disabled={!none && !selected.length} />}>
      {question.options
        .filter((option) => option !== none)
        .map(({ value, emoji, label }) => (
          <AnswerRow
            key={value}
            icon={emoji ?? icons[value]}
            label={label(t)}
            multi
            selected={selected.includes(value)}
            onPress={() => {
              const updated = toggleOption(latest.current, value, { multi: true });
              if (updated == null) return;
              latest.current = updated;
              page.setAnswer(updated, key);
            }}
          />
        ))}
      {notice && (
        <Text accessibilityLiveRegion="polite" style={text.body}>
          {notice}
        </Text>
      )}
    </Question>
  );
}
