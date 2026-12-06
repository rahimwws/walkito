import { ScrollView, StyleSheet, Text, View, useWindowDimensions, type StyleProp, type ViewStyle } from 'react-native';

import { colors, fonts, radius, stepsFor, type ExerciseStep } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';

import { StepImage } from './step-image';

/** A photograph's shape, width over height. */
const SHAPE = 4 / 3;
const BADGE = 30;
const GAP = 12;
/** How much of the next card shows beside the one in front. */
const PEEK = 36;
/** The width of a card in a compact strip. */
const COMPACT = 140;

export type StepCardProps = {
  step: ExerciseStep;
  /** 1-based, on the badge. */
  number: number;
  total: number;
  width: number;
  mirrored?: boolean;
  /** The cue under the photograph. Off where the host prints its own. */
  caption?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * One numbered step: a rounded 4:3 photograph with its number in the corner
 * and, under it, the short instruction for that step.
 */
export function StepCard({ step, number, total, width, mirrored, caption = true, style }: StepCardProps) {
  const t = useT();
  const height = Math.round(width / SHAPE);
  const cue = t(step.cueKey);
  return (
    <View
      style={[{ width }, style]}
      accessible
      accessibilityLabel={`${t('exercises.stepLabel', { n: number, total })}. ${cue}`}>
      <View style={styles.photo}>
        <StepImage step={step} width={width} height={height} mirrored={mirrored} style={styles.round} />
        <StepBadge number={number} />
      </View>
      {caption && (
        <Text style={styles.cue} maxFontSizeMultiplier={1.6}>
          {cue}
        </Text>
      )}
    </View>
  );
}

/** The number in a photograph's corner. A dark disc with a white numeral on any photograph. */
export function StepBadge({ number }: { number: number }) {
  return (
    <View style={styles.badge} pointerEvents="none">
      <Text style={styles.badgeText} maxFontSizeMultiplier={1.2}>
        {number}
      </Text>
    </View>
  );
}

export type StepStripProps = {
  exerciseId: string;
  mirrored?: boolean;
  /** Room kept either side of the first and last card. */
  gutter?: number;
  /** Small cards with no cue under them: a glance at every step in a list. */
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * Every step of a move side by side, a card's width and a peek of the next:
 * the move's page, the routine's rows. Swipes, and snaps a card at a time.
 */
export function StepStrip({ exerciseId, mirrored, gutter = 16, compact = false, style }: StepStripProps) {
  const { width } = useWindowDimensions();
  const steps = stepsFor(exerciseId);
  if (steps == null || steps.length === 0) return null;
  const single = steps.length === 1;
  const cardW = compact ? COMPACT : single ? width - 2 * gutter : Math.round(Math.min(width - 2 * gutter - PEEK, 380));
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      decelerationRate="fast"
      snapToInterval={compact ? undefined : cardW + GAP}
      snapToAlignment="start"
      contentContainerStyle={[styles.strip, { paddingHorizontal: gutter }]}
      style={style}>
      {steps.map((step, index) => (
        <StepCard key={index} step={step} number={index + 1} total={steps.length} width={cardW} mirrored={mirrored} caption={!compact} />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  strip: { gap: GAP, alignItems: 'flex-start' },
  photo: { alignSelf: 'stretch' },
  round: { borderRadius: radius.photo, borderCurve: 'continuous' },
  cue: { ...fonts.medium(17), color: colors.text, marginTop: 10, paddingHorizontal: 2 },
  badge: {
    position: 'absolute',
    top: 10,
    left: 10,
    width: BADGE,
    height: BADGE,
    borderRadius: BADGE / 2,
    backgroundColor: 'rgba(17,17,20,0.88)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { ...fonts.bold(17), color: '#FFFFFF', fontVariant: ['tabular-nums'] },
});
