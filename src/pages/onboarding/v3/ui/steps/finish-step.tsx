import { StyleSheet, Text, View } from 'react-native';

import { v3MaxScale, v3Palette, v3Pastels, v3Radius, v3Size, v3Space, v3Type } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { FluentIcon } from '@/shared/ui/fluent-icon';
import { Mascot, celebrateRig } from '@/shared/ui/mascot';
import { V3Button } from '@/shared/ui/v3/button';
import { V3Body } from '@/shared/ui/v3/screen';

import { listOf } from '../../model/flow';
import { V3_QUESTIONS } from '../../model/questions';
import type { V3StepProps } from '../step-props';

const HERO = 160;

/**
 * The last screen: the plan is ready, with the days and minutes she chose.
 * Its button ends the onboarding (the engine's `next` on the last step), and
 * the paywall follows.
 *
 * PROVISIONAL placeholder.
 */
export function FinishStep({ answers, next, busy }: V3StepProps) {
  const t = useT();
  const labelOf = (key: 'planDays' | 'planMinutes') =>
    V3_QUESTIONS[key].options.find((option) => option.value === listOf(answers[key])[0])?.label(t) ?? null;
  const days = labelOf('planDays');
  const minutes = labelOf('planMinutes');
  return (
    <V3Body
      title={t('v3.finish.title')}
      subtitle={t('v3.finish.body')}
      footer={<V3Button label={t('v3.finish.cta')} onPress={() => next()} loading={busy} />}>
      <View style={styles.hero}>
        <Mascot rig={celebrateRig} size={HERO} surface={v3Palette.page} />
      </View>
      {days != null && minutes != null && (
        <View style={styles.card}>
          <FluentIcon name="calendar" size={v3Size.optionLead} />
          <Text style={styles.plan} maxFontSizeMultiplier={v3MaxScale.body}>
            {t('onboarding.passport.planValue', { days, minutes })}
          </Text>
        </View>
      )}
    </V3Body>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', marginVertical: v3Space.lg },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: v3Space.md,
    padding: v3Space.lg,
    borderRadius: v3Radius.card,
    borderCurve: 'continuous',
    backgroundColor: v3Pastels.mint,
  },
  plan: { ...v3Type.bodyStrong, color: v3Palette.ink, flex: 1 },
});
