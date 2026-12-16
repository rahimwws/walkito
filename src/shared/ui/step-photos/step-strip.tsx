import { useRef, useState, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { colors, fonts, radius, stepsFor, type ExerciseStep } from '@/shared/config';
import type { ExerciseSide } from '@/shared/lib/exercise-side';
import { useT } from '@/shared/lib/i18n';

import { StepImage } from './step-image';
import { StepDots } from './step-stage';

/** A photograph's shape, width over height. */
const SHAPE = 4 / 3;
const BADGE = 30;
const GAP = 12;
/** The width of a card in a compact strip. */
const COMPACT = 140;

export type StepCardProps = {
  step: ExerciseStep;
  /** 1-based, on the badge. */
  number: number;
  total: number;
  width: number;
  side?: ExerciseSide;
  /** The cue under the photograph. Off where the host prints its own. */
  caption?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * One numbered step: a rounded 4:3 photograph with its number in the corner
 * and, under it, the short instruction for that step.
 */
export function StepCard({ step, number, total, width, side, caption = true, style }: StepCardProps) {
  const t = useT();
  const height = Math.round(width / SHAPE);
  const cue = t(step.cueKey);
  return (
    <View
      style={[{ width }, style]}
      accessible
      accessibilityLabel={`${t('exercises.stepLabel', { n: number, total })}. ${cue}`}>
      {step.image != null ? (
        <View style={styles.photo}>
          <StepImage step={step} width={width} height={height} side={side} style={styles.round} />
          <StepBadge number={number} />
        </View>
      ) : (
        <Text style={styles.stepLabel}>{t('exercises.stepLabel', { n: number, total })}</Text>
      )}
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
  side?: ExerciseSide;
  /** Room kept either side of the first and last card. */
  gutter?: number;
  /** Small cards with no cue under them: a glance at every step in a list. */
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function StepStrip({ exerciseId, side, gutter = 16, compact = false, style }: StepStripProps) {
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [width, setWidth] = useState(0);
  const [index, setIndex] = useState(0);
  const reduceMotion = useReducedMotion();
  const steps = stepsFor(exerciseId);
  if (steps == null || steps.length === 0 || (compact && steps.every((step) => step.image == null))) return null;
  const cardW = compact ? COMPACT : Math.min(width - 2 * gutter, 380);
  return (
    <View style={style} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      {cardW > 0 && (
        <ScrollView
          ref={scroll}
          horizontal
          pagingEnabled={!compact}
          onContentSizeChange={compact ? undefined : () => scroll.current?.scrollTo({ x: width * index, animated: false })}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={compact ? [styles.strip, { paddingHorizontal: gutter }] : undefined}
          onMomentumScrollEnd={compact ? undefined : (event) => {
            const page = Math.round(event.nativeEvent.contentOffset.x / width);
            setIndex(Math.max(0, Math.min(steps.length - 1, page)));
          }}>
          {steps.map((step, i) => (
            <View key={step.cueKey} style={compact ? undefined : { width, alignItems: 'center' }}>
              <StepCard step={step} number={i + 1} total={steps.length} width={cardW} side={side} caption={!compact} />
            </View>
          ))}
        </ScrollView>
      )}
      {!compact && (
        <StepDots
          count={steps.length}
          index={index}
          onSelect={(next) => {
            setIndex(next);
            scroll.current?.scrollTo({ x: width * next, animated: !reduceMotion });
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  strip: { gap: GAP, alignItems: 'flex-start' },
  photo: { alignSelf: 'stretch' },
  round: { borderRadius: radius.photo, borderCurve: 'continuous' },
  stepLabel: { ...fonts.semibold(17), color: colors.accent },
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
