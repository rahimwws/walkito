import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { v3MaxScale, v3Palette, v3Radius, v3Space, v3Type } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { FluentIcon } from '@/shared/ui/fluent-icon';
import { handsUpRig, idleRig, painRig, sadRig } from '@/shared/ui/mascot';
import { V3Ask } from '@/shared/ui/v3/ask';
import { useScreenReader } from '@/shared/ui/v3/auto-advance';
import { V3Button } from '@/shared/ui/v3/button';
import { V3Scale } from '@/shared/ui/v3/scale';

import { MORNING_PAIN_SEED, morningPainOf } from '../../../model/journey';
import { touchMorning } from '../../model/opening-care';
import { morningPose, type MorningRig } from '../../model/pain-block';
import type { V3StepProps } from '../step-props';

const RIGS = { handsUp: handsUpRig, idle: idleRig, pain: painRig, sad: sadRig } as const satisfies Record<MorningRig, unknown>;

export function MorningPainStep({ answer, next, busy }: V3StepProps) {
  const t = useT();
  const screenReader = useScreenReader();
  const [score, setScore] = useState(() => morningPainOf({ morningPain: answer }));
  const pose = score == null ? { rig: 'idle' as const, state: 'idle' as const } : morningPose(score);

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
        <>
          <V3Button
            label={t('v3.chrome.next')}
            disabled={score == null}
            loading={busy}
            onPress={() => {
              if (score != null) next({ morningPain: String(score) });
            }}
          />
          <V3Button
            variant="ghost"
            size="small"
            label={t('openingCare.skip')}
            disabled={busy}
            onPress={() => next({ morningPain: '' })}
          />
        </>
      }>
      <View style={styles.card} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <View style={styles.numberWell}>
          {score == null ? (
            <FluentIcon name="sunrise" size={64} />
          ) : (
            <Text style={styles.numeral} maxFontSizeMultiplier={v3MaxScale.display}>
              {score}
            </Text>
          )}
        </View>
        <Text style={styles.lineText} maxFontSizeMultiplier={v3MaxScale.body}>
          {t('openingCare.pick')}
        </Text>
      </View>
      <V3Scale
        value={score ?? MORNING_PAIN_SEED}
        numeral={false}
        ticks
        minLabel={t('v3.morning.min')}
        maxLabel={t('v3.morning.max')}
        valueLabel={(n) => (score == null ? t('openingCare.unset', { score: n }) : t('v3.morning.a11y', { score: n }))}
        accessibilityLabel={t('v3.morning.ask')}
        onTouch={() => setScore(touchMorning)}
        onChange={setScore}
        style={styles.scale}
      />
      {screenReader && score == null && (
        <V3Button
          label={t('openingCare.choose', { score: MORNING_PAIN_SEED })}
          variant="secondary"
          onPress={() => setScore(touchMorning)}
        />
      )}
    </V3Ask>
  );
}

const styles = StyleSheet.create({
  sheet: { gap: v3Space.lg },
  card: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: v3Space.sm,
    paddingTop: v3Space.lg,
    paddingBottom: v3Space.xl,
    paddingHorizontal: v3Space.xl,
    borderRadius: v3Radius.card,
    borderCurve: 'continuous',
    backgroundColor: v3Palette.surface,
  },
  numberWell: { minHeight: v3Type.numeral.lineHeight * v3MaxScale.display, justifyContent: 'center' },
  numeral: { ...v3Type.numeral, color: v3Palette.ink, textAlign: 'center', fontVariant: ['tabular-nums'] },
  lineText: { ...v3Type.body, color: v3Palette.inkMuted, textAlign: 'center' },
  scale: { marginTop: v3Space.sm },
});
