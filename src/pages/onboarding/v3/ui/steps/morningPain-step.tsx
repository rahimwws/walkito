import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';

import { MORNING_PAIN_SEED, morningPainOf, painBandOf } from '../../../model/journey';
import { Arc, scaleLabels } from '../arc';
import { Action, Link, Question } from '../question';
import type { V3StepProps } from '../step-props';

export function MorningPainStep(page: V3StepProps) {
  const t = useT();
  const [score, setScore] = useState(() => morningPainOf(page.answers));
  const band = painBandOf(score ?? MORNING_PAIN_SEED);
  const title = t('v3.intake.morning');
  return (
    <Question
      page={page}
      title={title}
      contentStyle={s.body}
      footer={
        <>
          <Action label={t('v3.chrome.next')} disabled={score == null} onPress={() => page.next({ morningPain: String(score) })} />
          <Link label={t('openingCare.skip')} onPress={() => page.next({ morningPain: '' })} />
        </>
      }>
      <View style={s.card} accessibilityLiveRegion="polite">
        <Text style={s.title}>{score == null ? t('v3.morning.ctaEmpty') : t(`v3.intake.${band}`, { score })}</Text>
        <Text style={s.bodyText}>{score == null ? t('openingCare.pick') : t(`v3.intake.${band}.line`)}</Text>
      </View>
      <Arc
        labels={scaleLabels}
        selected={score}
        onChange={setScore}
        label={title}
        valueLabel={score == null ? t('openingCare.unset', { score: MORNING_PAIN_SEED }) : t('v3.morning.a11y', { score })}
      />
    </Question>
  );
}

const s = StyleSheet.create({
  body: { justifyContent: 'space-between', paddingBottom: 6 },
  card: { padding: 16, gap: 4, borderRadius: 12, borderCurve: 'continuous', backgroundColor: colors.surface2 },
  title: { ...fonts.semibold(17), lineHeight: 24, color: colors.text },
  bodyText: { ...fonts.regular(17), lineHeight: 24, color: colors.text },
});
