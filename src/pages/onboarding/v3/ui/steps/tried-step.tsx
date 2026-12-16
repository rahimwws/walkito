import { useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { v3MaxScale, v3Palette, v3Space, v3Type } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { thinkingRig } from '@/shared/ui/mascot';
import { V3Ask } from '@/shared/ui/v3/ask';
import { V3Button } from '@/shared/ui/v3/button';
import { toggleOption } from '@/shared/ui/v3/option-card';
import { V3RadioRow } from '@/shared/ui/v3/radio-row';

import { listOf } from '../../model/flow';
import { triedFeedback } from '../../model/plan-answers';
import { V3_QUESTIONS } from '../../model/questions';
import type { V3StepProps } from '../step-props';
import { ResearchNote } from './proof-research-step';

export function TriedStep({ answer, setAnswer, next, busy }: V3StepProps) {
  const t = useT();
  const question = V3_QUESTIONS.tried;
  const chosen = listOf(answer).filter((value) => value !== 'none');
  const latest = useRef(chosen);
  latest.current = chosen;
  const feedback = triedFeedback(chosen);

  const toggle = (value: string) => {
    if (busy) return;
    const updated = toggleOption(latest.current, value, { multi: true });
    if (updated == null) return;
    latest.current = updated;
    setAnswer(updated, 'tried');
  };

  const submit = () => {
    if (busy) return;
    next({ tried: latest.current.length === 0 ? ['none'] : latest.current });
  };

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
          onPress={submit}
          loading={busy}
        />
      }>
      <Text style={styles.hint} maxFontSizeMultiplier={v3MaxScale.body}>{t('onboarding.tried.blurb')}</Text>
      <View pointerEvents={busy ? 'none' : 'auto'}>
        {question.options
          .filter((option) => option.value !== 'none')
          .map((option) => (
            <V3RadioRow
              key={option.value}
              label={option.label(t)}
              mark="square"
              multi
              selected={chosen.includes(option.value)}
              onPress={() => toggle(option.value)}
            />
          ))}
      </View>
      {feedback != null && (
        <Text style={styles.feedback} maxFontSizeMultiplier={v3MaxScale.body} accessibilityLiveRegion="polite">
          {t(feedback)}
        </Text>
      )}
      <ResearchNote />
    </V3Ask>
  );
}

const styles = StyleSheet.create({
  hint: { ...v3Type.caption, color: v3Palette.inkMuted },
  feedback: { ...v3Type.body, color: v3Palette.ink, paddingVertical: v3Space.xs },
});
