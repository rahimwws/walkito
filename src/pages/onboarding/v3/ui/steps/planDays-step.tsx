import { useEffect, useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { FadeInUp, FadeOut, ReduceMotion } from 'react-native-reanimated';

import { wakeLabel } from '@/entities/notifications';
import { v3Fonts, v3MaxScale, v3Motion, v3Palette, v3Pastels, v3Radius, v3Shadow, v3Size, v3Space, v3Type } from '@/shared/config';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { FluentIcon } from '@/shared/ui/fluent-icon';
import { thinkingRig } from '@/shared/ui/mascot';
import { V3Button } from '@/shared/ui/v3/button';
import { useV3NumberRoll } from '@/shared/ui/v3/number-roll';

import { wakeOf } from '../../../model/story';
import { NOTIFY_TOAST_MS, takeNotifyToast, type NotifyToast } from '../../model/notify-toast';
import {
  RECOMMENDED_DAYS,
  RECOMMENDED_MINUTES,
  RHYTHM_DAYS,
  RHYTHM_MINUTES,
  daysOf,
  minutesOf,
  weeklyMinutes,
  type RhythmDays,
  type RhythmMinutes,
} from '../../model/rhythm';
import type { V3StepProps } from '../step-props';
import { CAskSheet } from './c-ask-sheet';
import { CMarked } from './c-marked';
import { CTile } from './c-tile';

/** Above this text scale a row of three tiles is three full-width rows instead. */
const STACK_FROM_SCALE = 1.2;
const SPARKLE_DISC = 28;

/**
 * Days a week and minutes a day on one screen (spec C21): five days and five
 * minutes are chosen on arrival, so accepting the recommendation is one tap,
 * and the sentence under them says what it adds up to as it is changed.
 *
 * Writes `planDays` (`days3` / `days5` / `days7`) and `planMinutes`
 * (`min3` / `min5` / `min10`), each as a one-item list, as the classic
 * flow does. The one step key is the analytics view; there is no
 * `planMinutes` view.
 */
export function PlanDaysStep({ answers, setAnswer, next, busy }: V3StepProps) {
  const t = useT();
  const language = useLanguage();
  const { fontScale } = useWindowDimensions();
  const stacked = fontScale > STACK_FROM_SCALE;
  const days = daysOf(answers);
  const minutes = minutesOf(answers);
  const total = useV3NumberRoll(weeklyMinutes(days, minutes), v3Motion.timing.select + 80);
  const [toast, setToast] = useState<NotifyToast | null>(null);

  // What the notification screen was answered, said once as this one arrives.
  useEffect(() => {
    const taken = takeNotifyToast();
    if (taken == null) return undefined;
    setToast(taken);
    const timer = setTimeout(() => setToast(null), NOTIFY_TOAST_MS);
    return () => clearTimeout(timer);
  }, []);

  const row = (
    label: string,
    options: readonly { value: string; label: string }[],
    chosen: string,
    recommended: string,
    key: 'planDays' | 'planMinutes',
  ) => (
    <View style={styles.group}>
      <Text accessibilityRole="header" style={styles.label} maxFontSizeMultiplier={v3MaxScale.body}>
        {label}
      </Text>
      <View style={[styles.row, stacked && styles.column]}>
        {options.map((option) => (
          <View key={option.value} style={styles.cell}>
            <CTile
              label={option.value === recommended ? `${option.label}, ${t('onboarding.schedule.recommended')}` : option.label}
              selected={chosen === option.value}
              corner={false}
              onPress={() => setAnswer([option.value], key)}
              style={stacked ? undefined : styles.tileBox}>
              <Text style={styles.tileText} maxFontSizeMultiplier={v3MaxScale.body}>
                {option.label}
              </Text>
            </CTile>
            {option.value === recommended && (
              <View pointerEvents="none" style={styles.sparkle}>
                <FluentIcon name="sparkles" size={18} />
              </View>
            )}
          </View>
        ))}
      </View>
    </View>
  );

  return (
    <CAskSheet
      rig={thinkingRig}
      state="thinking"
      line={t('v3.rhythm.ask')}
      footer={<V3Button label={t('v3.rhythm.cta')} onPress={() => next()} loading={busy} />}
      overlay={
        toast != null && (
          <Animated.View
            entering={FadeInUp.duration(v3Motion.timing.fade).reduceMotion(ReduceMotion.System)}
            exiting={FadeOut.duration(v3Motion.timing.fade).reduceMotion(ReduceMotion.System)}
            style={styles.toast}
            accessibilityLiveRegion="polite">
            <Text style={styles.toastText} maxFontSizeMultiplier={v3MaxScale.body}>
              {toast === 'granted' ? t('v3.notify.granted', { time: wakeLabel(wakeOf(answers), language) }) : t('v3.notify.declined')}
            </Text>
          </Animated.View>
        )
      }>
      {row(
        t('v3.rhythm.days'),
        (Object.keys(RHYTHM_DAYS) as RhythmDays[]).map((value) => ({ value, label: t(`onboarding.days.${value}`) })),
        days,
        RECOMMENDED_DAYS,
        'planDays',
      )}
      {row(
        t('v3.rhythm.minutes'),
        (Object.keys(RHYTHM_MINUTES) as RhythmMinutes[]).map((value) => ({ value, label: t(`onboarding.minutes.${value}`) })),
        minutes,
        RECOMMENDED_MINUTES,
        'planMinutes',
      )}
      <View accessible accessibilityElementsHidden={false} style={styles.legend}>
        <FluentIcon name="sparkles" size={18} />
        <Text style={styles.legendText} maxFontSizeMultiplier={v3MaxScale.body}>
          {t('onboarding.schedule.recommended')}
        </Text>
      </View>
      <View style={styles.answer} accessibilityLiveRegion="polite">
        <CMarked text={t('v3.rhythm.total', { count: total })} style={styles.total} maxFontSizeMultiplier={v3MaxScale.title} />
        <Text style={styles.note} maxFontSizeMultiplier={v3MaxScale.body}>
          {t('v3.rhythm.note')}
        </Text>
      </View>
    </CAskSheet>
  );
}

const styles = StyleSheet.create({
  group: { gap: v3Space.sm + 2 },
  label: { ...v3Type.label, color: v3Palette.ink, paddingHorizontal: v3Space.xs },
  row: { flexDirection: 'row', gap: v3Space.sm + 2 },
  column: { flexDirection: 'column' },
  cell: { flex: 1 },
  tileBox: { minHeight: 72 },
  tileText: { ...v3Fonts.semibold(19), textAlign: 'center', color: v3Palette.ink },
  sparkle: {
    position: 'absolute',
    top: -10,
    right: -6,
    width: SPARKLE_DISC,
    height: SPARKLE_DISC,
    borderRadius: SPARKLE_DISC / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: v3Palette.surface,
    boxShadow: v3Shadow.small,
  },
  legend: { flexDirection: 'row', alignItems: 'center', gap: v3Space.sm, paddingHorizontal: v3Space.xs },
  legendText: { ...v3Type.caption, color: v3Palette.inkMuted },
  answer: {
    gap: v3Space.xs,
    paddingVertical: v3Space.lg,
    paddingHorizontal: v3Space.lg + 2,
    borderRadius: v3Radius.card,
    borderCurve: 'continuous',
    backgroundColor: v3Pastels.mint,
  },
  total: { ...v3Type.heading, color: v3Palette.ink },
  note: { ...v3Type.caption, color: v3Palette.inkMuted },
  toast: {
    alignSelf: 'center',
    paddingVertical: v3Space.md,
    paddingHorizontal: v3Space.lg,
    borderRadius: v3Size.buttonHeight / 2,
    borderCurve: 'continuous',
    backgroundColor: v3Palette.surface,
    boxShadow: v3Shadow.small,
  },
  toastText: { ...v3Type.label, color: v3Palette.ink, textAlign: 'center' },
});
