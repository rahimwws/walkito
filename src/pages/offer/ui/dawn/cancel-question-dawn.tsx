import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/shared/config';
import { useT, type Key } from '@/shared/lib/i18n';

import { dawnStyles, dawnType } from './look';

export type CancelReasonRow<R extends string> = { reason: R; label: Key };

/**
 * "What stopped you?" in the Dawn look: the title, the question, one line
 * on why it is asked, and the seven answers as rows between hairlines. The
 * logic is `cancel-question.tsx`'s own: this only draws the rows and says
 * which was tapped. It asks and records; it never offers a price.
 */
export function QuestionDawn<R extends string>({ reasons, onAnswer }: { reasons: readonly CancelReasonRow<R>[]; onAnswer: (reason: R) => void }) {
  const t = useT();
  return (
    <View>
      <View accessible accessibilityRole="header" style={styles.head}>
        <Text style={styles.title}>{t('offer.cancel.title')}</Text>
        <Text style={dawnStyles.soft}>{t('offer.cancel.question')}</Text>
      </View>
      <Text style={[dawnStyles.meta, styles.hint]}>{t('offer3.cancelSheet.hint')}</Text>
      <View style={dawnStyles.rule} />
      {reasons.map(({ reason, label }) => (
        <View key={reason}>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              void Haptics.selectionAsync();
              onAnswer(reason);
            }}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
            <Text style={styles.label}>{t(label)}</Text>
            <HugeiconsIcon icon={ArrowRight01Icon} size={20} color={colors.text3} strokeWidth={2} />
          </Pressable>
          <View style={dawnStyles.rule} />
        </View>
      ))}
    </View>
  );
}

/** The sheet's colour and corners, for the host that draws its own (the modal over Home). */
export const cancelSheetDawn = { radius: 28, scrim: 'rgba(0,0,0,0.4)' } as const;

const styles = StyleSheet.create({
  head: { gap: 4 },
  title: { ...dawnType.header, fontSize: 26, lineHeight: 32, color: colors.text },
  hint: { marginTop: 8, marginBottom: 16 },
  row: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  pressed: { opacity: 0.55 },
  label: { ...dawnType.body, color: colors.text, flex: 1 },
});
