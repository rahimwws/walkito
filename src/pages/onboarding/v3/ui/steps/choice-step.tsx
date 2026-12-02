import * as Haptics from 'expo-haptics';
import { StyleSheet, View } from 'react-native';

import { V3_PASTEL_ORDER, v3Space } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { V3Button } from '@/shared/ui/v3/button';
import { V3OptionCard, toggleOption } from '@/shared/ui/v3/option-card';
import { V3Body } from '@/shared/ui/v3/screen';

import { withName } from '../../../model/personalise';
import { listOf } from '../../model/flow';
import { V3_QUESTIONS } from '../../model/questions';
import type { V3StepProps } from '../step-props';

/**
 * Any choice question: one of several, or any number. What it asks is
 * `V3_QUESTIONS[step.key]`; the answer is the list of values chosen.
 *
 * PROVISIONAL: a plain list. A question that needs its own picture or layout
 * gets its own kind and its own file.
 */
export function ChoiceStep({ step, answers, answer, setAnswer, next, canContinue, busy }: V3StepProps) {
  const t = useT();
  const question = V3_QUESTIONS[step.key];
  if (question == null) return null;
  const name = typeof answers.name === 'string' ? answers.name : '';
  const selected = listOf(answer);
  const multi = question.multi === true;

  const pick = (value: string) => {
    const chosen = toggleOption(selected, value, { multi, max: question.max, exclusive: question.exclusive });
    // One more than the question takes: said with a buzz, not with silence.
    if (chosen == null) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      return;
    }
    setAnswer(chosen);
  };

  return (
    <V3Body
      title={withName(question.title(t), name)}
      subtitle={question.subtitle?.(t)}
      masked={question.masked}
      footer={<V3Button label={t('onboarding.cta.continue')} onPress={() => next()} disabled={!canContinue} loading={busy} />}>
      <View accessibilityRole={multi ? undefined : 'radiogroup'} style={styles.options}>
        {question.options.map((option, i) => (
          <V3OptionCard
            key={option.value}
            label={option.label(t)}
            caption={option.caption?.(t)}
            emoji={option.emoji}
            tone={option.emoji != null ? V3_PASTEL_ORDER[i % V3_PASTEL_ORDER.length] : undefined}
            badge={option.recommended === true ? t('onboarding.schedule.recommended') : undefined}
            selected={selected.includes(option.value)}
            multi={multi}
            onPress={() => pick(option.value)}
          />
        ))}
      </View>
    </V3Body>
  );
}

const styles = StyleSheet.create({
  options: { gap: v3Space.md },
});
