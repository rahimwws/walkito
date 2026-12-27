import { Modal, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CHROME_MAX_FONT_SCALE, colors, fonts, radius, stepsFor, target } from '@/shared/config';
import type { ExerciseSide } from '@/shared/lib/exercise-side';
import { useT } from '@/shared/lib/i18n';
import { guideFor } from '@/shared/ui/exercise-guide';

import { StepStage } from './step-stage';
import { useStepCycle } from './use-step-cycle';

export type StepPhotosModalProps = {
  exerciseId: string;
  guided?: boolean;
  visible: boolean;
  onClose: () => void;
  side?: ExerciseSide;
};

/**
 * A move's steps over whatever is behind, large enough to follow, for a screen
 * that has room for only a corner of them. Its own cycle, mounted only while
 * open, so nothing runs behind a closed one.
 */
export function StepPhotosModal({ exerciseId, visible, onClose, side, guided }: StepPhotosModalProps) {
  const insets = useSafeAreaInsets();
  const t = useT();
  return (
    <Modal visible={visible} animationType="fade" presentationStyle="overFullScreen" transparent onRequestClose={onClose} statusBarTranslucent>
      <View style={[styles.scrim, { paddingTop: insets.top + 12, paddingBottom: Math.max(insets.bottom, 16) }]}>
        {visible && <Sheet exerciseId={exerciseId} side={side} guided={guided} />}
        <Pressable
          accessibilityRole="button"
          onPress={onClose}
          hitSlop={8}
          style={({ pressed }) => [styles.close, { top: insets.top + 12 }, pressed && styles.pressed]}>
          <Text style={styles.closeText} maxFontSizeMultiplier={CHROME_MAX_FONT_SCALE}>
            {t('common.close')}
          </Text>
        </Pressable>
      </View>
    </Modal>
  );
}

function Sheet({ exerciseId, side, guided }: Pick<StepPhotosModalProps, 'exerciseId' | 'side' | 'guided'>) {
  const { width } = useWindowDimensions();
  const steps = stepsFor(exerciseId);
  const guide = guided ? guideFor(exerciseId) : undefined;
  const { index, select } = useStepCycle(steps?.length ?? 0, { running: !guide, resetKey: exerciseId, intervalMs: 3500 });
  const inner = Math.min(width - 32, 560) - 32;
  return (
    <View style={styles.card}>
      <StepStage key={exerciseId} exerciseId={exerciseId} guide={guide} index={index} onSelect={select} width={inner} side={side} annotated />
    </View>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.82)', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  card: { backgroundColor: colors.surface, borderRadius: radius.card, borderCurve: 'continuous', padding: 16, alignItems: 'center' },
  close: {
    position: 'absolute',
    left: 16,
    minHeight: target.min,
    paddingHorizontal: 18,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.16)',
    justifyContent: 'center',
  },
  closeText: { ...fonts.semibold(17), color: '#FFFFFF' },
  pressed: { opacity: 0.55 },
});
