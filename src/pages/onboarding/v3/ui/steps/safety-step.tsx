import { useState } from 'react';
import { Text, View } from 'react-native';
import { useT } from '@/shared/lib/i18n';
import { Action, Sheet } from '@/features/onboarding-offer';
import { listOf } from '../../model/flow';
import { safetyFeedback } from '../../model/plan-answers';
import { sheet } from '../question';
import type { V3StepProps } from '../step-props';
import { ChoiceStep } from './choice-step';

export function SafetyStep(page: V3StepProps) {
  const t = useT();
  const [open, show] = useState(false);
  const selected = listOf(page.answer);
  const feedback = safetyFeedback(page.answers, selected);
  const done = () => {
    show(false);
    page.next({ safety: selected });
  };
  return (
    <>
      <ChoiceStep {...page} onSubmit={() => feedback.skip ? show(true) : done()} />
      {open && (
        <Sheet title={t('firstLight.pause')} onClose={() => show(false)}>
          <View style={{ marginBottom: 24, gap: 12 }}>
            <Text style={[sheet.copy, { color: '#554F60' }]}>{t('firstLight.advice')}</Text>
            {selected.includes('fall') && <Text style={[sheet.copy, { color: '#554F60' }]}>{t('v3.safety.sheetSeated')}</Text>}
            {feedback.protectFeet && <Text style={[sheet.copy, { color: '#554F60' }]}>{t('planAnswers.protected')}</Text>}
          </View>
          <Action label={t('v3.safety.sheetCta')} onPress={done} />
        </Sheet>
      )}
    </>
  );
}
