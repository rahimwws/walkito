import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, ReduceMotion } from 'react-native-reanimated';

import { v3MaxScale, v3Palette, v3Radius, v3Space, v3Type } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { handsUpRig, idleRig, painRig, sadRig } from '@/shared/ui/mascot';
import { V3Ask } from '@/shared/ui/v3/ask';
import { V3Button } from '@/shared/ui/v3/button';
import { useV3NumberRoll } from '@/shared/ui/v3/number-roll';
import { V3Scale } from '@/shared/ui/v3/scale';

import { MORNING_PAIN_SEED, morningPainOf } from '../../../model/journey';
import { morningLineKey, morningPose, type MorningRig } from '../../model/pain-block';
import type { V3StepProps } from '../step-props';

const RIGS = { handsUp: handsUpRig, idle: idleRig, pain: painRig, sad: sadRig } as const satisfies Record<MorningRig, unknown>;
/** The numeral counts to a new value in this long: a number under a thumb, not a count-up. */
const ROLL_MS = 160;

/**
 * Screen `morningPain` (C04): how sore the first steps were this morning, 0 to
 * 10, the number the whole product is about. The numeral is ink at every
 * value (colour never judges it) and the mascot wears the band the thumb is
 * in. Until she touches the scale the seeded 5 is soft ink, there is no line
 * under it and the button is disabled: the seed cannot be recorded by
 * tapping straight through. Kept as a string, as the classic flow keeps it.
 */
export function MorningPainStep({ answer, setAnswer, next, busy }: V3StepProps) {
  const t = useT();
  const score = morningPainOf({ morningPain: answer }) ?? MORNING_PAIN_SEED;
  const [touched, setTouched] = useState(answer != null && answer !== String(MORNING_PAIN_SEED));
  const shown = useV3NumberRoll(score, ROLL_MS);
  const pose = touched ? morningPose(score) : { rig: 'idle' as const, state: 'idle' as const };

  return (
    <V3Ask
      tint="peach"
      rig={RIGS[pose.rig]}
      state={pose.state}
      intensity={'intensity' in pose ? pose.intensity : undefined}
      ache={'ache' in pose ? pose.ache : undefined}
      mirrored
      line={t('v3.morning.ask')}
      masked
      sheetStyle={styles.sheet}
      footer={
        <V3Button
          label={touched ? t('v3.morning.cta') : t('v3.morning.ctaEmpty')}
          disabled={!touched}
          loading={busy}
          onPress={() => next({ morningPain: String(score) })}
        />
      }>
      <View style={styles.card} accessible={false}>
        <Text style={[styles.numeral, !touched && styles.numeralSoft]} maxFontSizeMultiplier={v3MaxScale.display} accessibilityElementsHidden importantForAccessibility="no">
          {shown}
        </Text>
        <View style={styles.line}>
          {touched && (
            <Animated.Text
              key={morningLineKey(score)}
              entering={FadeIn.duration(160).reduceMotion(ReduceMotion.System)}
              style={styles.lineText}
              maxFontSizeMultiplier={v3MaxScale.body}>
              {t(morningLineKey(score))}
            </Animated.Text>
          )}
        </View>
      </View>
      <V3Scale
        value={score}
        numeral={false}
        ticks
        minLabel={t('v3.morning.min')}
        maxLabel={t('v3.morning.max')}
        valueLabel={(n) => t('v3.morning.a11y', { score: n })}
        accessibilityLabel={t('v3.morning.ask')}
        onTouch={() => setTouched(true)}
        onChange={(value) => {
          setTouched(true);
          setAnswer(String(value));
        }}
        style={styles.scale}
      />
    </V3Ask>
  );
}

const styles = StyleSheet.create({
  sheet: { gap: v3Space.lg },
  card: {
    alignItems: 'center',
    paddingTop: v3Space.lg,
    paddingBottom: v3Space.xl,
    paddingHorizontal: v3Space.xl,
    borderRadius: v3Radius.card,
    borderCurve: 'continuous',
    backgroundColor: v3Palette.surface,
  },
  numeral: { ...v3Type.numeral, color: v3Palette.ink, textAlign: 'center', fontVariant: ['tabular-nums'] },
  numeralSoft: { color: v3Palette.inkMuted },
  line: { minHeight: 52, justifyContent: 'flex-start' },
  lineText: { ...v3Type.body, color: v3Palette.inkMuted, textAlign: 'center' },
  scale: { marginTop: v3Space.sm },
});
