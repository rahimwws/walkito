import { StyleSheet, Text, View } from 'react-native';

import { ZONE_LABEL_KEYS } from '@/entities/leg-zone';
import { v3MaxScale, v3Palette, v3Radius, v3Shadow, v3Space, v3Type } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { FluentIcon } from '@/shared/ui/fluent-icon';
import { thumbsUpRig } from '@/shared/ui/mascot';
import { V3Button } from '@/shared/ui/v3/button';
import { V3Display } from '@/shared/ui/v3/display';
import { V3MascotStage } from '@/shared/ui/v3/mascot-stage';
import { V3OptionCard } from '@/shared/ui/v3/option-card';
import { V3Body, useV3ScreenTint } from '@/shared/ui/v3/screen';

import { recentStart } from '../../../model/journey';
import { openingCareOf } from '../../model/opening-care';
import { V3_QUESTIONS } from '../../model/questions';
import type { V3StepProps } from '../step-props';

export function StartingPointStep({ answers, setAnswer, next, back, busy, canContinue }: V3StepProps) {
  const t = useT();
  useV3ScreenTint('peach');
  const { zones, noPain, side, score, duration } = openingCareOf(answers);
  const question = V3_QUESTIONS.duration;

  if (!noPain && side == null) {
    return <V3Body masked title={t('openingCare.where')} footer={<V3Button label={t('v3.chrome.back')} onPress={back} />} />;
  }

  return (
    <V3Body
      masked
      contentStyle={styles.content}
      footer={
        <V3Button
          label={t('v3.chrome.next')}
          onPress={() => next()}
          disabled={!canContinue || (!noPain && duration == null)}
          loading={busy}
        />
      }>
      <V3Display text={t('v3.start.title')} />
      {!noPain ? (
        <>
          <View style={styles.card}>
            <SummaryRow label={t('v3.card.where')} values={zones.map((zone) => t(ZONE_LABEL_KEYS[zone]))} />
            {side != null && <SummaryRow label={t('openingCare.side')} values={[side.label(t)]} />}
            {score != null && <SummaryRow label={t('v3.card.firstSteps')} values={[t('v3.card.firstStepsValue', { score })]} />}
            <View style={styles.note}>
              <FluentIcon name="sunrise" size={28} />
              <Text style={styles.noteText} maxFontSizeMultiplier={v3MaxScale.body}>
                {score == null ? t('openingCare.later') : t('openingCare.compare')}
              </Text>
            </View>
          </View>
          <View style={styles.question}>
            <Text accessibilityRole="header" style={styles.ask} maxFontSizeMultiplier={v3MaxScale.title}>
              {question.title(t)}
            </Text>
            <Text style={styles.hint} maxFontSizeMultiplier={v3MaxScale.body}>
              {t('v3.duration.hint')}
            </Text>
          </View>
          <View accessibilityRole="radiogroup" style={styles.options}>
            {question.options.map((option) => (
              <V3OptionCard
                key={option.value}
                label={option.label(t)}
                emoji={option.emoji}
                selected={duration === option}
                caption={duration === option && recentStart(answers) ? t('openingCare.lighter') : undefined}
                disabled={busy}
                onPress={() => setAnswer([option.value], 'duration')}
              />
            ))}
          </View>
        </>
      ) : (
        <>
          <Text style={styles.ask} maxFontSizeMultiplier={v3MaxScale.title}>
            {t('v3.card.noPain')}
          </Text>
          <V3MascotStage rig={thumbsUpRig} state="happy" bubble="beside" size={88} line={t('openingCare.withoutRating')} />
          <Text style={styles.hint} maxFontSizeMultiplier={v3MaxScale.body}>
            {t('onboarding.pain.disclaimer')}
          </Text>
        </>
      )}
    </V3Body>
  );
}

function SummaryRow({ label, values }: { label: string; values: string[] }) {
  return (
    <View style={styles.row}>
      <Text style={styles.hint} maxFontSizeMultiplier={v3MaxScale.body}>
        {label}
      </Text>
      <View style={styles.values}>
        {values.map((value) => (
          <Text key={value} style={styles.value} maxFontSizeMultiplier={v3MaxScale.body}>
            {value}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: v3Space.lg, paddingTop: v3Space.md },
  card: {
    gap: v3Space.sm,
    padding: v3Space.lg,
    borderRadius: v3Radius.card,
    borderCurve: 'continuous',
    backgroundColor: v3Palette.surface,
    boxShadow: v3Shadow.small,
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: v3Space.md },
  values: { flexGrow: 1, maxWidth: '100%' },
  value: { ...v3Type.label, color: v3Palette.ink, textAlign: 'right' },
  note: {
    marginTop: v3Space.xs,
    paddingTop: v3Space.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: v3Palette.line,
    flexDirection: 'row',
    gap: v3Space.md,
  },
  noteText: { ...v3Type.body, color: v3Palette.ink, flex: 1 },
  question: { gap: v3Space.xs },
  ask: { ...v3Type.heading, color: v3Palette.ink },
  hint: { ...v3Type.caption, color: v3Palette.inkMuted },
  options: { gap: v3Space.md - 2 },
});
