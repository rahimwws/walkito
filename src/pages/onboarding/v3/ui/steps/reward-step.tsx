import { StyleSheet, Text } from 'react-native';

import { colors, fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';

import { sampleResult } from '../../model/sample-care';
import { Action, Interlude, text } from '../question';
import type { V3StepProps } from '../step-props';

export function RewardStep(page: V3StepProps) {
  const t = useT();
  const result = sampleResult(page.answers);
  const stopped = result === 'stopped';
  return (
    <Interlude footer={<Action label={t('v3.chrome.next')} onPress={() => page.next()} />}>

      <Text style={[text.title, text.center, s.title]} accessibilityRole="header">
        {t(`v3.intake.result.${result}`)}
      </Text>
      {result !== 'done' && <Text style={s.note}>{t(`sampleCare.${result}.body`)}</Text>}
      {stopped && <Text style={s.note}>{t('restCare.safety')}</Text>}
    </Interlude>
  );
}

const s = StyleSheet.create({
  title: { marginTop: 60 },
  note: { ...fonts.regular(19), lineHeight: 28, textAlign: 'center', color: colors.text2, marginTop: 16 },
});
