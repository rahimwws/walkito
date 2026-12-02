import { StyleSheet, View } from 'react-native';

import { v3Space } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import type { FluentName } from '@/shared/ui/fluent-icon';
import { thinkingRig } from '@/shared/ui/mascot';
import { V3Ask } from '@/shared/ui/v3/ask';
import { V3Button } from '@/shared/ui/v3/button';
import { V3OptionCard, toggleOption } from '@/shared/ui/v3/option-card';

import { listOf } from '../../model/flow';
import { V3_QUESTIONS } from '../../model/questions';
import type { V3StepProps } from '../step-props';

const LEADS: Readonly<Record<string, FluentName>> = {
  insoles: 'sandal',
  stretching: 'lotus',
  shoes: 'runningShoe',
  rest: 'couch',
  physio: 'healthWorker',
};

/**
 * Screen `tried` (C08): what she has tried. Any number; the button carries
 * the empty answer ("Nothing yet") until something is ticked, so there is
 * no "none" row to scroll to. The next screen answers this one by name.
 */
export function TriedStep({ answer, setAnswer, next, busy }: V3StepProps) {
  const t = useT();
  const question = V3_QUESTIONS.tried;
  const chosen = listOf(answer).filter((value) => value !== 'none');

  return (
    <V3Ask
      tint="sky"
      rig={thinkingRig}
      state="thinking"
      line={t('v3.tried.ask')}
      masked
      footer={
        <V3Button
          label={chosen.length === 0 ? t('onboarding.tried.none') : t('v3.chrome.next')}
          onPress={() => next({ tried: chosen.length === 0 ? ['none'] : chosen })}
          loading={busy}
        />
      }>
      <View style={styles.options}>
        {question.options
          .filter((option) => option.value !== 'none')
          .map((option) => (
            <V3OptionCard
              key={option.value}
              label={option.label(t)}
              emoji={LEADS[option.value]}
              multi
              selected={chosen.includes(option.value)}
              onPress={() => setAnswer(toggleOption(chosen, option.value, { multi: true }) ?? chosen)}
            />
          ))}
      </View>
    </V3Ask>
  );
}

const styles = StyleSheet.create({
  options: { gap: v3Space.md - 2 },
});
