import { StyleSheet, Text } from 'react-native';

import { v3MaxScale, v3Palette, v3Space, v3Type } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { V3Button } from '@/shared/ui/v3/button';
import { V3Chips } from '@/shared/ui/v3/chips';
import { V3Body } from '@/shared/ui/v3/screen';

import { listOf } from '../../model/flow';
import type { V3StepProps } from '../step-props';

/**
 * Screen `planDays`: group C. Days a week and minutes a day on one screen:
 * it writes `planDays` (`days3` / `days5` / `days7`) and `planMinutes`
 * (`min3` / `min5` / `min10`); the one step key is the analytics view.
 * A placeholder body; the group C implementer owns this file and replaces it
 * (spec C21).
 */
export function PlanDaysStep({ answers, setAnswer, next, busy }: V3StepProps) {
  const t = useT();
  return (
    <V3Body title={t('v3.rhythm.ask')} footer={<V3Button label={t('v3.rhythm.cta')} onPress={() => next()} loading={busy} />}>
      <Text style={styles.label} maxFontSizeMultiplier={v3MaxScale.body}>
        {t('v3.rhythm.days')}
      </Text>
      <V3Chips
        value={listOf(answers.planDays)[0] ?? null}
        onChange={(value) => setAnswer([value], 'planDays')}
        options={[
          { value: 'days3', label: t('onboarding.days.days3') },
          { value: 'days5', label: t('onboarding.days.days5') },
          { value: 'days7', label: t('onboarding.days.days7') },
        ]}
      />
      <Text style={styles.label} maxFontSizeMultiplier={v3MaxScale.body}>
        {t('v3.rhythm.minutes')}
      </Text>
      <V3Chips
        value={listOf(answers.planMinutes)[0] ?? null}
        onChange={(value) => setAnswer([value], 'planMinutes')}
        options={[
          { value: 'min3', label: t('onboarding.minutes.min3') },
          { value: 'min5', label: t('onboarding.minutes.min5') },
          { value: 'min10', label: t('onboarding.minutes.min10') },
        ]}
      />
    </V3Body>
  );
}

const styles = StyleSheet.create({
  label: { ...v3Type.bodyStrong, color: v3Palette.ink, marginTop: v3Space.md },
});
