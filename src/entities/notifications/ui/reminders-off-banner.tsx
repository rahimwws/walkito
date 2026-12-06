import Cancel01Icon from '@hugeicons/core-free-icons/Cancel01Icon';
import Notification03Icon from '@hugeicons/core-free-icons/Notification03Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius, target } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';

import { dismissOffBanner, offBannerDismissedAt, offBannerDue } from '../model/off-banner';
import { useReminderReach } from '../model/reach';

/**
 * "Reminders are off · Turn on": a small line for Home when she has refused
 * notifications at the system. "Turn on" opens the system's Settings for the
 * app, where the switch is; the cross puts it away for a week. Renders nothing
 * when reminders can reach her, or when none was ever refused.
 */
export function RemindersOffBanner() {
  const t = useT();
  const { denied } = useReminderReach();
  const [dismissedAt, setDismissedAt] = useState(offBannerDismissedAt);
  if (!offBannerDue(denied, dismissedAt, Date.now())) return null;

  return (
    <View style={styles.row} accessibilityRole="alert">
      <HugeiconsIcon icon={Notification03Icon} size={22} color={colors.text2} strokeWidth={1.75} />
      <Text style={styles.text} numberOfLines={2}>
        {t('notifications.offBanner')}
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => void Linking.openSettings()}
        hitSlop={8}
        style={({ pressed }) => [styles.turnOn, pressed && styles.pressed]}>
        <Text style={styles.turnOnText}>{t('notifications.offBannerTurnOn')}</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('notifications.offBannerDismiss')}
        onPress={() => {
          const now = Date.now();
          dismissOffBanner(now);
          setDismissedAt(now);
        }}
        hitSlop={8}
        style={({ pressed }) => [styles.close, pressed && styles.pressed]}>
        <HugeiconsIcon icon={Cancel01Icon} size={18} color={colors.text3} strokeWidth={2} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: target.min,
    paddingLeft: 14,
    paddingRight: 4,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
  },
  text: { ...fonts.regular(17), color: colors.text2, flex: 1 },
  turnOn: { minHeight: target.min, justifyContent: 'center' },
  turnOnText: { ...fonts.semibold(17), color: colors.accent },
  close: { minHeight: target.min, minWidth: target.min, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.5 },
});
