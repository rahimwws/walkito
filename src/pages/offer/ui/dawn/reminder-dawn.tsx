import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import type { RenewalAlert } from '@/features/renewal-alert';
import { colors } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';

import { dawnType } from './look';

export function ReminderDawn({ reminder, day, busy }: { reminder: RenewalAlert; day: string; busy: boolean }) {
  const t = useT();
  const { enabled, allowed, canAsk, toggle, allow } = reminder;
  const disabled = busy || reminder.busy;
  const title = t('paymentCare.remind');
  const hint = reminder.busy
    ? t('dawnOffer.cta.checking')
    : !enabled
      ? t('paymentCare.off')
      : allowed
        ? t('paymentCare.on', { date: day })
        : t('paymentCare.blocked');
  return (
    <View style={styles.box}>
      <View style={styles.row}>
        <View style={styles.copy}>
          <Text style={styles.label} accessibilityElementsHidden importantForAccessibility="no">{title}</Text>
          <Text style={styles.hint}>{hint}</Text>
        </View>
        <Switch
          accessibilityLabel={title}
          accessibilityState={{ checked: enabled, disabled, busy: reminder.busy }}
          disabled={disabled}
          value={enabled}
          onValueChange={toggle}
          hitSlop={8}
          trackColor={{ true: colors.accent }}
        />
      </View>
      {enabled && !allowed && !reminder.busy && (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled }}
          disabled={disabled}
          onPress={allow}
          style={({ pressed }) => [styles.button, (pressed || disabled) && styles.dim]}>
          <Text style={styles.action}>{t(canAsk ? 'paymentCare.allow' : 'tomorrowCare.settings')}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { paddingHorizontal: 16, paddingVertical: 12, borderRadius: 18, borderCurve: 'continuous', backgroundColor: colors.surface2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  copy: { flex: 1 },
  label: { ...dawnType.bodyStrong, color: colors.text },
  hint: { ...dawnType.body, color: colors.text2 },
  button: { minHeight: 44, alignSelf: 'flex-start', justifyContent: 'center' },
  action: { ...dawnType.bodyStrong, color: colors.accent },
  dim: { opacity: 0.6 },
});
