import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { v3MaxScale, v3Palette, v3Size, v3Space, v3Type } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { V3Button } from '@/shared/ui/v3/button';
import { V3Body } from '@/shared/ui/v3/screen';

import { MORNING_PAIN_SEED, morningPainOf } from '../../../model/journey';
import type { V3StepProps } from '../step-props';

const SCORES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;
const DOT = 48;

/**
 * The first steps this morning, 0 to 10: the daily check-in's own question,
 * kept as a string (`'6'`), as the classic flow keeps it.
 *
 * The chosen number is the violet whatever it is: colour says which, never
 * how bad.
 *
 * PROVISIONAL placeholder: the spec's scale has a face or the mascot react.
 */
export function MorningPainStep({ answers, setAnswer, next, busy }: V3StepProps) {
  const t = useT();
  const score = morningPainOf(answers) ?? MORNING_PAIN_SEED;
  return (
    <V3Body
      masked
      title={t('onboarding.morning.title')}
      subtitle={t('onboarding.morning.blurb')}
      footer={<V3Button label={t('onboarding.cta.continue')} onPress={() => next({ morningPain: String(score) })} loading={busy} />}>
      <Text style={styles.score} accessibilityLabel={t('onboarding.morning.a11y', { score })} maxFontSizeMultiplier={v3MaxScale.chrome}>
        {score}
      </Text>
      <View accessibilityRole="radiogroup" style={styles.scale}>
        {SCORES.map((value) => {
          const on = value === score;
          return (
            <Pressable
              key={value}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              accessibilityLabel={t('onboarding.morning.a11y', { score: value })}
              onPress={() => {
                void Haptics.selectionAsync();
                setAnswer(String(value));
              }}
              style={[styles.dot, on && styles.dotOn]}>
              <Text style={[styles.dotText, on && styles.dotTextOn]} maxFontSizeMultiplier={v3MaxScale.chrome}>
                {value}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.ends}>
        <Text style={styles.end} maxFontSizeMultiplier={v3MaxScale.button}>
          {t('onboarding.morning.min')}
        </Text>
        <Text style={styles.end} maxFontSizeMultiplier={v3MaxScale.button}>
          {t('onboarding.morning.max')}
        </Text>
      </View>
    </V3Body>
  );
}

const styles = StyleSheet.create({
  score: { ...v3Type.display, fontSize: 72, lineHeight: 80, color: v3Palette.ink, textAlign: 'center', marginVertical: v3Space.lg },
  scale: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: v3Space.md },
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: DOT / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: v3Palette.surface,
    borderWidth: v3Size.line,
    borderColor: v3Palette.line,
  },
  dotOn: { backgroundColor: v3Palette.violet, borderColor: v3Palette.violet },
  dotText: { ...v3Type.label, color: v3Palette.ink },
  dotTextOn: { color: v3Palette.onViolet },
  ends: { flexDirection: 'row', justifyContent: 'space-between', marginTop: v3Space.sm },
  end: { ...v3Type.caption, color: v3Palette.inkMuted },
});
