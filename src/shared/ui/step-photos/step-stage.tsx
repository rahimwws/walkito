import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { FadeIn, ReduceMotion } from 'react-native-reanimated';

import { colors, fonts, radius, stepsFor } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';

import { StepBadge } from './step-strip';
import { StepImage } from './step-image';

const SHAPE = 4 / 3;
const DOT = 10;

/** One dot per step. A step's own dot is wider, and every dot is a 44-point target. */
export function StepDots({
  count,
  index,
  onSelect,
  style,
}: {
  count: number;
  index: number;
  onSelect: (next: number) => void;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useT();
  if (count < 2) return null;
  return (
    <View style={[styles.dots, style]} accessibilityRole="tablist">
      {Array.from({ length: count }, (_, i) => (
        <Pressable
          key={i}
          accessibilityRole="tab"
          accessibilityState={{ selected: i === index }}
          accessibilityLabel={t('exercises.stepLabel', { n: i + 1, total: count })}
          hitSlop={4}
          onPress={() => onSelect(i)}
          style={styles.dotHit}>
          <View style={[styles.dot, i === index && styles.dotOn]} />
        </Pressable>
      ))}
    </View>
  );
}

export type StepStageProps = {
  exerciseId: string;
  /** Which step is in front. The host owns it (`useStepCycle`). */
  index: number;
  onSelect: (next: number) => void;
  width: number;
  /** The frame's height; the 4:3 of the photograph by default. */
  height?: number;
  mirrored?: boolean;
  /** The cue for the step in front, under the photograph. */
  caption?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * One step at a time, large: the photograph in front fades into the next as the
 * move goes from its start to its end and back, its number in the corner, the
 * step's cue under it and a dot per step to go to one by hand.
 */
export function StepStage({ exerciseId, index, onSelect, width, height, mirrored, caption = true, style }: StepStageProps) {
  const t = useT();
  const steps = stepsFor(exerciseId);
  if (steps == null || steps.length === 0) return null;
  const at = Math.min(index, steps.length - 1);
  const step = steps[at];
  const h = height ?? Math.round(width / SHAPE);
  return (
    <View style={[{ width }, styles.stage, style]}>
      <View
        style={styles.frame}
        accessible
        accessibilityLabel={`${t('exercises.stepLabel', { n: at + 1, total: steps.length })}. ${t(step.cueKey)}`}
        accessibilityLiveRegion="polite">
        <Animated.View key={at} entering={FadeIn.duration(260).reduceMotion(ReduceMotion.System)}>
          <StepImage step={step} width={width} height={h} mirrored={mirrored} style={styles.round} />
        </Animated.View>
        {steps.length > 1 && <StepBadge number={at + 1} />}
      </View>
      {caption && (
        <Text style={styles.cue} maxFontSizeMultiplier={1.6}>
          {t(step.cueKey)}
        </Text>
      )}
      <StepDots count={steps.length} index={at} onSelect={onSelect} />
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { alignItems: 'center' },
  frame: { alignSelf: 'stretch' },
  round: { borderRadius: radius.photo, borderCurve: 'continuous' },
  cue: { ...fonts.medium(17), color: colors.text, textAlign: 'center', marginTop: 10 },
  dots: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  dotHit: { width: 32, height: 44, alignItems: 'center', justifyContent: 'center' },
  dot: { width: DOT, height: DOT, borderRadius: DOT / 2, backgroundColor: colors.text3, opacity: 0.45 },
  dotOn: { backgroundColor: colors.accent, opacity: 1, width: DOT + 6, borderRadius: (DOT + 6) / 2 },
});
