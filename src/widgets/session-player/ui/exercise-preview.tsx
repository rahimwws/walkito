import ArrowExpandDiagonal01Icon from '@hugeicons/core-free-icons/ArrowExpandDiagonal01Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useEffect, useImperativeHandle, useRef, useState, type ReactNode, type Ref } from 'react';
import { Pressable, StyleSheet, Text, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';

import { useIntake } from '@/entities/profile';
import { colors, fonts, stepsFor } from '@/shared/config';
import type { ExerciseSide } from '@/shared/lib/exercise-side';
import { useT } from '@/shared/lib/i18n';
import { ExerciseGuide, guideFor } from '@/shared/ui/exercise-guide';
import { CLIP_BACKDROP, StepArtwork, StepDots, StepPhotosModal, useStepCycle } from '@/shared/ui/step-photos';

/** What a host can ask of a preview: open it large, as a tap would. For a host
 * that is one accessible element and takes the double-tap itself. */
export type ExercisePreviewHandle = { expand: () => void };

export type ExercisePreviewProps = {
  exerciseId: string;
  guided?: boolean;
  style?: StyleProp<ViewStyle>;
  /** A tap opens its steps large, with a small expand chip in the corner. */
  expandable?: boolean;
  /** The frame's shape, width over height. The photographs' own 4:3 by default. */
  aspectRatio?: number;
  /**
   * Defaults to the saved intake; a host that knows
   * the side before the intake is saved (onboarding saves it at the very end)
   * passes it.
   */
  side?: ExerciseSide;
  /** Whether the photographs change by themselves. A host pauses them for what
   * it can see and this cannot: its screen out of focus, the app in the
   * background. */
  playing?: boolean;
  /** The first photograph is drawn. */
  onFirstFrame?: () => void;
  /** Where the expand chip sits. */
  expandPlacement?: 'top-right' | 'bottom-right';
  /** The large view opened or closed. */
  onViewerChange?: (open: boolean) => void;
  /** Drawn over the photograph and under the expand chip. */
  children?: ReactNode;
  ref?: Ref<ExercisePreviewHandle>;
};

/**
 * An exercise's drawn steps on their own, one at a time, the start and the end
 * of the movement in turn. The preview a chip opens
 * on the plan screen and the cards of the first week: the same drawings,
 * flipping and order as the player.
 */
export function ExercisePreview({
  exerciseId,
  guided,
  style,
  expandable = false,
  aspectRatio = 4 / 3,
  side: sideProp,
  playing = true,
  onFirstFrame,
  expandPlacement = 'bottom-right',
  onViewerChange,
  children,
  ref,
}: ExercisePreviewProps) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const intake = useIntake();
  const side = sideProp === undefined ? intake?.side : sideProp;
  const steps = stepsFor(exerciseId);
  const guide = guided ? guideFor(exerciseId) : undefined;
  const { index, select } = useStepCycle(steps?.length ?? 0, { running: !guide && playing && !open, resetKey: exerciseId });

  const firstFrame = useRef(onFirstFrame);
  firstFrame.current = onFirstFrame;
  const told = useRef(false);
  useEffect(() => {
    if (size == null || told.current) return;
    told.current = true;
    firstFrame.current?.();
  }, [size]);

  const viewer = useRef(onViewerChange);
  viewer.current = onViewerChange;
  const setViewer = (next: boolean) => {
    setOpen(next);
    viewer.current?.(next);
  };

  useImperativeHandle(ref, () => ({
    expand: () => {
      if (expandable) setViewer(true);
    },
  }));

  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setSize((prev) => (prev != null && prev.width === width && prev.height === height ? prev : { width, height }));
  };

  const step = steps?.[Math.min(index, (steps?.length ?? 1) - 1)];

  const card = (
    <View style={[styles.frame, { aspectRatio }, style]} onLayout={onLayout}>
      {size != null && guide ? (
        <ExerciseGuide key={exerciseId} id={exerciseId} guide={guide} {...size} side={side} active={playing && !open} />
      ) : size != null && steps != null && (
        <StepArtwork steps={steps} index={index} width={size.width} height={size.height} side={side} />
      )}
      {size != null && step != null && step.image == null && size.width >= 210 && size.height >= 130 && (
        <View style={styles.textOnly}>
          <Text style={styles.cue}>{t(step.cueKey)}</Text>
        </View>
      )}
      {!guide && steps != null && steps.length > 1 && (
        <View style={styles.dots} pointerEvents={expandable ? 'none' : 'box-none'}>
          <StepDots count={steps.length} index={index} onSelect={select} style={styles.dotsPill} />
        </View>
      )}
      {children}
      {expandable && (
        <View
          style={[styles.expand, expandPlacement === 'top-right' ? styles.expandTop : styles.expandBottom]}
          pointerEvents="none">
          <HugeiconsIcon icon={ArrowExpandDiagonal01Icon} size={18} color={colors.text} strokeWidth={2} />
        </View>
      )}
    </View>
  );
  if (!expandable) return card;
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('widgets.expandDemo')}
        onPress={() => {
          Haptics.selectionAsync();
          setViewer(true);
        }}>
        {card}
      </Pressable>
      <StepPhotosModal guided={guided} exerciseId={exerciseId} side={side} visible={open} onClose={() => setViewer(false)} />
    </>
  );
}

export { CLIP_BACKDROP };

const styles = StyleSheet.create({
  frame: { overflow: 'hidden' },
  textOnly: { flex: 1, paddingHorizontal: 16, paddingBottom: 44, justifyContent: 'center' },
  cue: { ...fonts.medium(19), color: colors.text, textAlign: 'center' },
  dots: { position: 'absolute', left: 0, right: 0, bottom: 4, alignItems: 'center' },
  dotsPill: { paddingHorizontal: 6 },
  expand: {
    position: 'absolute',
    right: 12,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  expandTop: { top: 12 },
  expandBottom: { bottom: 12 },
});
