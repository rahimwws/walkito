import Cancel01Icon from '@hugeicons/core-free-icons/Cancel01Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { AccessibilityInfo, Pressable, StyleSheet, Text, View } from 'react-native';

import { finishFreeStart, lookingAround } from '@/entities/purchase';
import { gentleDayToday } from '@/features/gentle-day';
import { colors, fonts, target, v3MaxScale } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';

const reasons = ['try', 'price', 'unsure', 'other'] as const;

export function SkipReason() {
  const t = useT();
  return (
    <View style={styles.block}>
      <View style={styles.row}>
        <Text maxFontSizeMultiplier={v3MaxScale.title} style={styles.question} accessibilityRole="header">{t('freeStart.question')}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('freeStart.dismiss')}
          onPress={() => finishFreeStart()}
          style={({ pressed }) => [styles.close, pressed && styles.pressed]}>
          <HugeiconsIcon icon={Cancel01Icon} color={colors.text2} size={22} strokeWidth={2} />
        </Pressable>
      </View>
      <View style={styles.choices}>
        {reasons.map((reason) => (
          <Pressable
            key={reason}
            accessibilityRole="button"
            onPress={() => {
              if (!lookingAround() || gentleDayToday() || !finishFreeStart(reason)) return;
              void Haptics.selectionAsync();
              AccessibilityInfo.announceForAccessibility(t('freeStart.thanks'));
            }}
            style={({ pressed }) => [styles.choice, pressed && styles.pressed]}>
            <Text maxFontSizeMultiplier={v3MaxScale.button} style={styles.answer}>{t(`freeStart.${reason}`)}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  block: { marginBottom: 16, gap: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  question: { ...fonts.medium(17), color: colors.text2, flex: 1 },
  close: { width: target.min, height: target.min, marginRight: -10, justifyContent: 'center', alignItems: 'center' },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choice: { maxWidth: '100%', minHeight: target.min, paddingHorizontal: 14, paddingVertical: 10, justifyContent: 'center', borderRadius: 20, backgroundColor: colors.surface2 },
  answer: { ...fonts.medium(17), color: colors.text, textAlign: 'center' },
  pressed: { opacity: 0.65 },
});
