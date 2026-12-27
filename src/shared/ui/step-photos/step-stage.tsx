import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { colors, fonts, stepsFor, type ExerciseStep } from '@/shared/config';
import type { ExerciseSide } from '@/shared/lib/exercise-side';
import { useT } from '@/shared/lib/i18n';
import { ExerciseGuide, type Guide } from '@/shared/ui/exercise-guide';
import { MotionStage } from '@/shared/ui/motion-stage';

import { CLIP_BACKDROP, StepImage, type StepImageProps } from './step-image';

const SHAPE = 4 / 3;
const DOT = 7;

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
  guide?: Guide;
  /** Which step is in front. The host owns it (`useStepCycle`). */
  index: number;
  onSelect: (next: number) => void;
  width: number;
  /** The frame's height; the 4:3 of the photograph by default. */
  height?: number;
  side?: ExerciseSide;
  /** The cue for the step in front, under the photograph. */
  caption?: boolean;
  annotated?: boolean;
  running?: boolean;
  controls?: boolean;
  style?: StyleProp<ViewStyle>;
};

function Pose({ visible, ...props }: StepImageProps & { visible: boolean }) {
  const opacity = useSharedValue(visible ? 1 : 0);
  useEffect(() => {
    opacity.value = withTiming(visible ? 1 : 0, { duration: 210, easing: Easing.inOut(Easing.cubic), reduceMotion: ReduceMotion.System });
  }, [visible, opacity]);
  const fade = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return <Animated.View style={[StyleSheet.absoluteFill, fade]}><StepImage {...props} /></Animated.View>;
}

export function StepArtwork({
  steps,
  index,
  width,
  height = Math.round(width / SHAPE),
  side,
}: {
  steps: readonly ExerciseStep[];
  index: number;
  width: number;
  height?: number;
  side?: ExerciseSide;
}) {
  if (steps[index]?.image == null || width <= 0 || height <= 0) return null;
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width, height }}>
      {steps.map((pose, n) => pose.image != null && (
        <Pose key={pose.cueKey} visible={n === index} step={pose} width={width} height={height} side={side} />
      ))}
    </View>
  );
}

export function StepStage({ exerciseId, guide, index, onSelect, width, height, side, caption = true, controls = true, annotated = false, style }: StepStageProps) {
  const t = useT();
  const [cue, setCue] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const steps = stepsFor(exerciseId);
  if (steps == null || steps.length === 0) return null;
  const at = Math.min(guide ? selected ?? cue : index, steps.length - 1);
  const step = steps[at];
  const h = height ?? Math.round(width / SHAPE);
  return (
    <View style={[{ width }, styles.stage, style]}>
      <View
        style={[styles.frame, { width, height: step.image == null ? 0 : h }]}
        accessible
        accessibilityLabel={`${t('exercises.stepLabel', { n: at + 1, total: steps.length })}. ${t(step.cueKey)}`}
        accessibilityLiveRegion="polite">
        {guide ? (
          <ExerciseGuide id={exerciseId} guide={guide} width={width} height={h} side={side}
            selected={selected} playing={selected == null} onStep={setCue} />
        ) : annotated ? (
          <MotionStage
            exerciseId={exerciseId}
            steps={steps}
            index={at}
            width={Math.min(width, h * SHAPE)}
            side={side === 'left' || side === 'right' ? side : null}
            phase="pose"
            active={false}
            reducedMotion
          />
        ) : (
          <StepArtwork steps={steps} index={at} width={width} height={h} side={side} />
        )}
      </View>
      {caption && (
        <View style={styles.prompts}>
          {steps.map((pose, n) => (
            <Text key={pose.cueKey} style={[styles.cue, n > 0 && styles.overlap, n !== at && styles.hidden]} accessible={false} maxFontSizeMultiplier={1.6}>
              {t(pose.cueKey)}
            </Text>
          ))}
        </View>
      )}
      {controls && <StepDots count={steps.length} index={at} onSelect={guide ? setSelected : onSelect} />}
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { alignItems: 'center' },
  frame: { alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center', backgroundColor: CLIP_BACKDROP },
  prompts: { flexDirection: 'row', width: '100%', paddingTop: 8 },
  cue: { ...fonts.medium(17), color: colors.text, textAlign: 'center', width: '100%' },
  overlap: { marginLeft: '-100%' },
  hidden: { opacity: 0 },
  dots: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  dotHit: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  dot: { width: DOT, height: DOT, borderRadius: DOT / 2, backgroundColor: colors.text3, opacity: 0.45 },
  dotOn: { backgroundColor: colors.accent, opacity: 1, width: DOT + 6, borderRadius: (DOT + 6) / 2 },
});
