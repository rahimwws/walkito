import { StyleSheet, Text, View } from 'react-native';

import type { Goal } from '@/entities/program';
import { colors, fonts } from '@/shared/config';
import { useT, type Key } from '@/shared/lib/i18n';
import { TITLE_SCALE } from '@/widgets/session-player';

import { GUTTER } from './rhythm';

type Tip = { key: Key };

/**
 * Heel pain: what the guidance puts beside the exercises. In Riel 2023 the
 * advice and a heel cup did most of the work and the exercises added little on
 * top, so leaving them out left out the larger half. Shoes first, since the
 * first steps of the day are what hurt.
 */
const HEEL_TIPS: readonly Tip[] = [
  { key: 'pages.plan.helps.shoes' },
  { key: 'pages.plan.helps.indoors' },
  { key: 'pages.plan.helps.load' },
  { key: 'pages.plan.helps.tape' },
  { key: 'pages.plan.helps.night' },
  { key: 'pages.plan.helps.time' },
];

/**
 * Flat feet: said plainly that the work is strength, not shape. Exercise does
 * not raise an adult's arch by any amount that matters, and nothing here may
 * suggest it does.
 */
const ARCH_TIPS: readonly Tip[] = [
  { key: 'pages.plan.helps.arch' },
  { key: 'pages.plan.helps.archShoes' },
];

/** The tips for these goals, or none: only heel pain and the arch have any. */
export function helpsTips(goals: readonly Goal[]): readonly Tip[] {
  const active = (type: Goal['type']) => goals.some((g) => g.type === type && g.status === 'active');
  if (active('pain_free_mornings')) return HEEL_TIPS;
  if (active('arch_hold')) return ARCH_TIPS;
  return [];
}

/** The tips are plain lines under a heading. */
export function HelpsCard({ goals }: { goals: readonly Goal[] }) {
  const t = useT();
  const tips = helpsTips(goals);
  if (tips.length === 0) return null;

  return (
    <View style={styles.group}>
      <Text style={styles.label}>{t('pages.plan.helps.eyebrow')}</Text>
      <Text accessibilityRole="header" style={styles.title} maxFontSizeMultiplier={1.7}>
        {t('pages.plan.helps.title')}
      </Text>
      {tips.map((tip) => (
        <Text key={tip.key} style={styles.body} maxFontSizeMultiplier={TITLE_SCALE}>
          {t(tip.key)}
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
