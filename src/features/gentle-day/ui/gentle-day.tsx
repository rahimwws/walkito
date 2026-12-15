import CheckmarkCircle02Icon from '@hugeicons/core-free-icons/CheckmarkCircle02Icon';
import InformationCircleIcon from '@hugeicons/core-free-icons/InformationCircleIcon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { AccessibilityInfo, StyleSheet, Text, View } from 'react-native';

import { checkInOn, todayDayNumber, todayKey } from '@/entities/program';
import { colors, fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { Action } from '@/shared/ui/dawn';
import { ReplayMask } from '@/shared/ui/replay-mask';

import { chooseRest, useRestOn } from '../model/rest';
import { gentleDayToday } from '../model/use-gentle-day';

export function GentleDay() {
  const t = useT();
  const today = todayKey();
  const resting = useRestOn(today);
  if (!gentleDayToday()) return null;

  const rest = () => {
    if (today !== todayKey() || !gentleDayToday()) return;
    chooseRest(today);
    AccessibilityInfo.announceForAccessibility(t('gentleCare.resting'));
  };

  return (
    <ReplayMask style={styles.content}>
      <Text accessibilityRole="header" style={styles.title}>{t('gentleCare.title')}</Text>
      <Text style={styles.body}>{t(checkInOn(todayDayNumber()) == null ? 'restCare.rest' : 'gentleCare.counts')}</Text>
      <View style={styles.line}>
        <HugeiconsIcon icon={InformationCircleIcon} size={21} color={colors.text2} strokeWidth={1.8} />
        <Text style={styles.safety}>{t('gentleCare.safety')}</Text>
      </View>
      {resting ? (
        <View accessible accessibilityLabel={t('gentleCare.resting')} style={styles.saved}>
          <HugeiconsIcon icon={CheckmarkCircle02Icon} size={24} color={colors.accent} strokeWidth={2} />
          <Text style={styles.savedLabel}>{t('gentleCare.resting')}</Text>
        </View>
      ) : (
        <Action label={t('gentleCare.rest')} onPress={rest} />
      )}
    </ReplayMask>
  );
}

const styles = StyleSheet.create({
  content: { gap: 12 },
  title: { ...fonts.bold(26, -0.55), color: colors.text },
  body: { ...fonts.regular(19), color: colors.text },
  line: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  safety: { ...fonts.regular(17), color: colors.text2, flex: 1 },
  saved: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 56, paddingHorizontal: 16, paddingVertical: 12, backgroundColor: colors.surface2, borderRadius: 16, borderCurve: 'continuous' },
  savedLabel: { ...fonts.semibold(18, -0.25), flex: 1, color: colors.text },
});
