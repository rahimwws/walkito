import { useEffect, useRef, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { v3MaxScale, v3Motion, v3Palette, v3Shadow, v3Space, v3Type } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { heartRig } from '@/shared/ui/mascot';
import { REPLAY_MASK } from '@/shared/ui/replay-mask';
import { V3Button } from '@/shared/ui/v3/button';
import { V3MascotStage } from '@/shared/ui/v3/mascot-stage';

import { listOf } from '../../model/flow';
import { safetyFeedback } from '../../model/plan-answers';
import type { V3StepProps } from '../step-props';
import { Multiple } from './multiple';

/** What the scrim is: the ink at 42%. */
const SCRIM = 'rgba(31, 27, 46, 0.42)';
const SHEET_RADIUS = 32;
const DISC = 108;
/** How far below its place the sheet starts: past the foot of any screen. */
const SHEET_TRAVEL = 640;

export function SafetyStep(page: V3StepProps) {
  const t = useT();
  const [sheet, setSheet] = useState<'doctor' | 'seated' | null>(null);
  const selected = listOf(page.answer);
  const feedback = safetyFeedback(page.answers, selected);
  const submit = (safety: string[]) => {
    const { outcome } = safetyFeedback(page.answers, safety);
    if (outcome.kind === 'sheet') {
      page.setAnswer(safety, 'safety');
      setSheet(outcome.sheet);
    } else {
      page.next({ safety });
    }
  };
  return (
    <>
      <Multiple
        page={page}
        onSubmit={submit}
        notice={
          feedback.high
            ? t('planAnswers.high')
            : feedback.protectFeet
              ? t('planAnswers.protected')
              : feedback.skip
                ? t('planAnswers.skip')
                : undefined
        }
      />
      {sheet && (
        <SafetySheet
          kind={sheet}
          protectFeet={feedback.protectFeet}
          onDone={() => {
            setSheet(null);
            page.next({ safety: selected });
          }}
        />
      )}
    </>
  );
}

function SafetySheet({ kind, protectFeet, onDone }: { kind: 'doctor' | 'seated'; protectFeet: boolean; onDone: () => void }) {
  const t = useT();
  const reduceMotion = useReducedMotion();
  const insets = useSafeAreaInsets();
  const { height, fontScale } = useWindowDimensions();
  const [leaving, setLeaving] = useState(false);
  const exit = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shown = useSharedValue(0);
  const rise = useSharedValue(1);

  useEffect(() => {
    shown.value = withTiming(1, { duration: v3Motion.timing.fade, reduceMotion: ReduceMotion.Never });
    if (!reduceMotion) rise.value = withSpring(0, { ...v3Motion.spring.settle, reduceMotion: ReduceMotion.Never });
  }, [reduceMotion, shown, rise]);

  useEffect(
    () => () => {
      if (exit.current != null) clearTimeout(exit.current);
    },
    [],
  );

  const scrim = useAnimatedStyle(() => ({ opacity: shown.value }));
  const body = useAnimatedStyle(() => ({
    opacity: shown.value,
    transform: reduceMotion ? [] : [{ translateY: rise.value * SHEET_TRAVEL }],
  }));

  const close = () => {
    if (exit.current != null) return;
    setLeaving(true);
    shown.value = withTiming(0, { duration: v3Motion.timing.fade, easing: Easing.out(Easing.quad), reduceMotion: ReduceMotion.Never });
    exit.current = setTimeout(onDone, v3Motion.timing.fade);
  };

  return (
    <Modal transparent animationType="none" statusBarTranslucent onRequestClose={() => undefined}>
      <Animated.View style={[styles.scrim, scrim]} />
      <View style={[styles.anchor, { paddingTop: insets.top + v3Space.md }]} pointerEvents="box-none" {...REPLAY_MASK}>
        <Animated.View
          accessibilityViewIsModal
          style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, v3Space.lg) + v3Space.sm }, body]}>
          <ScrollView style={styles.scroll} contentContainerStyle={styles.advice}>
            {height >= 740 && fontScale < 1.35 && <V3MascotStage rig={heartRig} size={DISC} disc="sky" surface={v3Palette.surface} />}
            <Text accessibilityRole="header" style={styles.title} maxFontSizeMultiplier={v3MaxScale.title}>
              {t('v3.safety.sheetTitle')}
            </Text>
            <Text style={styles.text} maxFontSizeMultiplier={v3MaxScale.body}>
              {kind === 'doctor' ? t('v3.safety.sheetDoctor') : t('v3.safety.sheetSeated')}
            </Text>
            <Text style={styles.text} maxFontSizeMultiplier={v3MaxScale.body}>
              {t('planAnswers.skip')}
            </Text>
            {protectFeet && (
              <Text style={styles.text} maxFontSizeMultiplier={v3MaxScale.body}>
                {t('planAnswers.protected')}
              </Text>
            )}
            <V3Button label={t('v3.safety.sheetCta')} onPress={close} loading={leaving} style={styles.cta} />
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: SCRIM },
  anchor: { flex: 1, justifyContent: 'flex-end' },
  scroll: { flexGrow: 0, flexShrink: 1 },
  advice: { alignItems: 'flex-start', gap: v3Space.md },
  sheet: {
    flexShrink: 1,
    paddingTop: v3Space.xl + v3Space.xs,
    paddingHorizontal: v3Space.xl,
    borderTopLeftRadius: SHEET_RADIUS,
    borderTopRightRadius: SHEET_RADIUS,
    borderCurve: 'continuous',
    backgroundColor: v3Palette.surface,
    boxShadow: v3Shadow.card,
  },
  title: { ...v3Type.title, color: v3Palette.ink },
  text: { ...v3Type.body, color: v3Palette.inkMuted },
  cta: { alignSelf: 'stretch', marginTop: v3Space.md },
});
