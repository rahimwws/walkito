import { Image, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, stepsFor, type ExerciseStep } from '@/shared/config';
import { thumbnailFocus } from '@/shared/lib/exercise-motion';
import { mirroredFor, type ExerciseSide } from '@/shared/lib/exercise-side';

import { thumbnailFrame } from './thumbnail-frame';

export const CLIP_BACKDROP = 'transparent';
const SMALL_THUMBNAIL = 80;

export type StepImageProps = {
  step: ExerciseStep;
  width: number;
  height: number;
  side?: ExerciseSide;
  style?: StyleProp<ViewStyle>;
};

export function StepImage({ step, width, height, side, style }: StepImageProps) {
  return (
    <View style={[styles.frame, { width, height }, style]}>
      {step.image != null && (
        <Image
          source={step.image}
          resizeMode="contain"
          fadeDuration={0}
          style={[{ width, height }, mirroredFor(side, step.drawnSide) && styles.mirrored]}
          accessibilityIgnoresInvertColors
          accessible={false}
        />
      )}
    </View>
  );
}

export function ExerciseThumbnail({ exerciseId, width }: { exerciseId: string; width: number }) {
  const step = stepsFor(exerciseId)?.find((pose) => pose.image != null);
  const height = Math.round(width * 0.75);
  const frame = thumbnailFrame(width, height, width <= SMALL_THUMBNAIL ? thumbnailFocus(exerciseId, step?.sha256) : null);
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.thumbnail, { width, height, borderRadius: Math.min(16, width * 0.16) }]}>
      {step?.image != null && (
        <StepImage step={step} width={frame.width} height={frame.height} style={{ left: frame.left, top: frame.top }} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { overflow: 'hidden' },
  thumbnail: { overflow: 'hidden', borderCurve: 'continuous', backgroundColor: colors.surface2 },
  mirrored: { transform: [{ scaleX: -1 }] },
});
