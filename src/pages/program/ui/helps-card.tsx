import { StyleSheet, Text, View } from 'react-native';

import { useIntake } from '@/entities/profile';
import { planSettings, type Goal } from '@/entities/program';
import { helpsTips } from '@/entities/relief/helps';
import { colors, fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { TITLE_SCALE } from '@/widgets/session-player';

import { GUTTER } from './rhythm';

/** The tips are plain lines under a heading. */
export function HelpsCard({ goals }: { goals: readonly Goal[] }) {
  const t = useT();
  const active = (type: Goal['type']) => goals.some((g) => g.type === type && g.status === 'active');
  const zones = active('pain_free_mornings') ? ['heel'] : active('arch_hold') ? ['arch'] : [];
  const tips = helpsTips(zones, useIntake()?.safety, planSettings().protectFeet);
  if (tips.length === 0) return null;

  return (
    <View style={styles.group}>
      <Text style={styles.label}>{t('pages.plan.helps.eyebrow')}</Text>
      <Text accessibilityRole="header" style={styles.title} maxFontSizeMultiplier={1.7}>
        {t('pages.plan.helps.title')}
      </Text>
      {tips.map((tip) => (
        <Text key={tip} style={styles.body} maxFontSizeMultiplier={TITLE_SCALE}>
          {t(tip)}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    marginHorizontal: GUTTER,
    paddingVertical: 24,
    gap: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.separator,
  },
  label: { ...fonts.medium(15), color: colors.text3 },
  title: { ...fonts.bold(22, -0.45), color: colors.text },
  body: { ...fonts.regular(17), color: colors.text },
});
