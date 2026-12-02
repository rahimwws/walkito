import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { v3Motion } from '@/shared/config';
import { useT, type Key } from '@/shared/lib/i18n';
import { Mascot, thinkingRig } from '@/shared/ui/mascot';

import { pw, pwRadius, pwScale, pwType } from './look-v3';

export type CancelReasonRow<R extends string> = { reason: R; label: Key };

/**
 * "What stopped you?" in the v3 look (spec E10): the thinking mascot on a
 * lilac disc beside the title and the question, a hint, and seven white rows
 * with a chevron. The logic is `cancel-question.tsx`'s own: this only draws
 * the rows and says which was tapped.
 */
export function QuestionV3<R extends string>({ reasons, onAnswer }: { reasons: readonly CancelReasonRow<R>[]; onAnswer: (reason: R) => void }) {
  const t = useT();
  return (
    <View style={styles.question}>
      <View style={styles.head}>
        <View style={styles.disc}>
          <Mascot rig={thinkingRig} size={72} paper={pw.card} ink={pw.ink} surface={pw.lilac} easterEgg={false} />
        </View>
        <View accessible accessibilityRole="header" style={styles.titles}>
          <Text style={styles.title} maxFontSizeMultiplier={pwScale.text}>
            {t('offer.cancel.title')}
          </Text>
          <Text style={styles.ask} maxFontSizeMultiplier={pwScale.text}>
            {t('offer.cancel.question')}
          </Text>
        </View>
      </View>
      <Text style={styles.hint} maxFontSizeMultiplier={pwScale.text}>
        {t('offer3.cancelSheet.hint')}
      </Text>
      <View style={styles.rows}>
        {reasons.map(({ reason, label }) => (
          <Row key={reason} label={t(label)} onPress={() => onAnswer(reason)} />
        ))}
      </View>
    </View>
  );
}

function Row({ label, onPress }: { label: string; onPress: () => void }) {
  const reduceMotion = useReducedMotion();
  const pressed = useSharedValue(0);
  const style = useAnimatedStyle(() => ({ transform: reduceMotion ? [] : [{ scale: 1 - pressed.value * 0.03 }], opacity: reduceMotion ? 1 - pressed.value * 0.3 : 1 }));
  return (
    <Pressable
      accessibilityRole="button"
      onPressIn={() => {
        pressed.value = withTiming(1, { duration: 90, reduceMotion: ReduceMotion.Never });
      }}
      onPressOut={() => {
        pressed.value = withSpring(0, { ...v3Motion.spring.press, reduceMotion: ReduceMotion.Never });
      }}
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}>
      <Animated.View style={[styles.row, style]}>
        <Text style={styles.label} maxFontSizeMultiplier={pwScale.text}>
          {label}
        </Text>
        <HugeiconsIcon icon={ArrowRight01Icon} size={20} color={pw.inkFaint} strokeWidth={2} />
      </Animated.View>
    </Pressable>
  );
}

/** The sheet's colour and corners, for the host that draws its own (the modal over Home). */
export const cancelSheetV3 = { backgroundColor: pw.page, borderTopLeftRadius: pwRadius.sheet, borderTopRightRadius: pwRadius.sheet, scrim: pw.scrim, grabber: pw.markRing } as const;

const styles = StyleSheet.create({
  question: { gap: 8 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  disc: { width: 84, height: 84, borderRadius: 42, backgroundColor: pw.lilac, alignItems: 'center', justifyContent: 'center' },
  titles: { flex: 1 },
  title: { ...pwType.title, color: pw.ink },
  ask: { ...pwType.body, color: pw.inkSoft },
  hint: { ...pwType.fine, color: pw.inkSoft },
  rows: { gap: 8, marginTop: 4 },
  row: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: pwRadius.plan,
    borderCurve: 'continuous',
    backgroundColor: pw.card,
  },
  label: { ...pwType.option, color: pw.ink, flex: 1 },
});
