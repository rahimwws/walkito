import { useEffect, useRef, useState } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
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
import { heartRig, pointingRig, thumbsUpRig } from '@/shared/ui/mascot';
import { V3Ask, useV3AskReply } from '@/shared/ui/v3/ask';
import { V3Button } from '@/shared/ui/v3/button';
import { V3MascotStage } from '@/shared/ui/v3/mascot-stage';
import { V3OptionCard, toggleOption } from '@/shared/ui/v3/option-card';

import { listOf } from '../../model/flow';
import { safetyOutcome } from '../../model/pain-block';
import { V3_QUESTIONS } from '../../model/questions';
import type { V3StepProps } from '../step-props';

/** What the scrim is: the ink at 42%. */
const SCRIM = 'rgba(31, 27, 46, 0.42)';
const SHEET_RADIUS = 32;
const DISC = 108;
/** How far below its place the sheet starts: past the foot of any screen. */
const SHEET_TRAVEL = 640;

/**
 * Screen `safety` (C07): the one serious question, asked plainly and calmly.
 * Any number may be ticked; the button carries "None of these" until one is.
 * Nobody is turned away. `safetyPlan` decides the plan exactly as it does
 * today (a seated first week, the doctor's advice, protected feet); this
 * screen only says so: a seated flag opens a quiet sheet with what changes
 * and what to do, with no warning haptic, no red and no alarm, and "I
 * understand" goes on. Nothing or numbness alone gets a reply in the bubble.
 */
export function SafetyStep({ answer, setAnswer, next, busy }: V3StepProps) {
  const t = useT();
  const question = V3_QUESTIONS.safety;
  const chosen = listOf(answer).filter((value) => value !== 'none');
  const { stage, screenReader, pick } = useV3AskReply();
  const [sheet, setSheet] = useState<'doctor' | 'seated' | null>(null);
  /** With a screen reader the reply is read first and Continue is pressed again. */
  const replied = useRef(false);

  const onContinue = () => {
    if (replied.current) {
      next();
      return;
    }
    setAnswer(chosen.length === 0 ? ['none'] : chosen);
    const outcome = safetyOutcome(chosen);
    if (outcome.kind === 'sheet') {
      setSheet(outcome.sheet);
      return;
    }
    // After a button the reply holds a little less than after a tap.
    replied.current = screenReader;
    pick({ rig: thumbsUpRig, state: 'happy', line: t(outcome.line), ms: v3Motion.timing.pickAdvance + 100 }, () => next());
  };

  return (
    <>
      <V3Ask
        tint="sky"
        rig={pointingRig}
        line={t('v3.safety.ask')}
        stage={stage}
        masked
        footer={<V3Button label={chosen.length === 0 ? t('v3.safety.ctaNone') : t('v3.chrome.next')} onPress={onContinue} loading={busy} />}>
        <View style={styles.options}>
          {question.options
            .filter((option) => option.value !== 'none')
            .map((option) => (
              <V3OptionCard
                key={option.value}
                label={option.label(t)}
                emoji={option.emoji}
                multi
                selected={chosen.includes(option.value)}
                onPress={() => {
                  replied.current = false;
                  setAnswer(toggleOption(chosen, option.value, { multi: true }) ?? chosen);
                }}
              />
            ))}
        </View>
      </V3Ask>
      <SafetySheet kind={sheet} onDone={() => next()} />
    </>
  );
}

/**
 * The sheet: a scrim and a white sheet rising from the bottom. It is closed
 * by its button alone (not by the scrim, a swipe or the back button), so the
 * advice is read. The mascot stands in a disc, never on the white.
 */
function SafetySheet({ kind, onDone }: { kind: 'doctor' | 'seated' | null; onDone: () => void }) {
  const t = useT();
  const reduceMotion = useReducedMotion();
  const insets = useSafeAreaInsets();
  const [leaving, setLeaving] = useState(false);
  const shown = useSharedValue(0);
  const rise = useSharedValue(1);

  useEffect(() => {
    if (kind == null) return;
    shown.value = withTiming(1, { duration: v3Motion.timing.fade, reduceMotion: ReduceMotion.Never });
    rise.value = reduceMotion
      ? withTiming(0, { duration: v3Motion.timing.fade, reduceMotion: ReduceMotion.Never })
      : withSpring(0, { ...v3Motion.spring.settle, reduceMotion: ReduceMotion.Never });
  }, [kind, reduceMotion, shown, rise]);

  const scrim = useAnimatedStyle(() => ({ opacity: shown.value }));
  const body = useAnimatedStyle(() => ({ opacity: reduceMotion ? shown.value : 1, transform: [{ translateY: rise.value * SHEET_TRAVEL }] }));

  const close = () => {
    if (leaving) return;
    setLeaving(true);
    shown.value = withTiming(0, { duration: v3Motion.timing.fade, easing: Easing.out(Easing.quad), reduceMotion: ReduceMotion.Never });
    setTimeout(onDone, v3Motion.timing.fade);
  };

  if (kind == null) return null;
  return (
    <Modal transparent animationType="none" statusBarTranslucent onRequestClose={() => undefined}>
      <Animated.View style={[styles.scrim, scrim]} />
      <View style={styles.anchor} pointerEvents="box-none">
        <Animated.View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, v3Space.lg) + v3Space.sm }, body]}>
          <V3MascotStage rig={heartRig} size={DISC} disc="sky" surface={v3Palette.surface} />
          <Text accessibilityRole="header" style={styles.title} maxFontSizeMultiplier={v3MaxScale.title}>
            {t('v3.safety.sheetTitle')}
          </Text>
          <Text style={styles.text} maxFontSizeMultiplier={v3MaxScale.body}>
            {kind === 'doctor' ? t('v3.safety.sheetDoctor') : t('v3.safety.sheetSeated')}
          </Text>
          <V3Button label={t('v3.safety.sheetCta')} onPress={close} loading={leaving} style={styles.cta} />
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  options: { gap: v3Space.md - 2 },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: SCRIM },
  anchor: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    alignItems: 'flex-start',
    gap: v3Space.md,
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
