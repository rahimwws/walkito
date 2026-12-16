import Cancel01Icon from '@hugeicons/core-free-icons/Cancel01Icon';
import Shield01Icon from '@hugeicons/core-free-icons/Shield01Icon';
import SunriseIcon from '@hugeicons/core-free-icons/SunriseIcon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fonts, target } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { REPLAY_MASK } from '@/shared/ui/replay-mask';

import { useCareStreakVisible } from '../model/visibility';
import type { CareSummary } from '../model/week';
import { CareCalendar } from './care-calendar';
import { CareStreakSwitch } from './streak-switch';

type Props = { open: boolean; onClose: () => void; summary: CareSummary };

export function CareSheet({ open, onClose, summary }: Props) {
  const t = useT();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const visible = useCareStreakVisible();
  const { current, longest, total, spares } = summary;

  return (
    <Modal visible={open} animationType={reduced ? 'none' : 'slide'} presentationStyle="pageSheet" allowSwipeDismissal onRequestClose={onClose}>
      <View style={[styles.sheet, { paddingTop: process.env.EXPO_OS === 'android' ? insets.top : 0 }]} {...REPLAY_MASK}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('common.close')}
            style={({ pressed }) => [styles.close, pressed && styles.pressed]}
            onPress={onClose}>
            <HugeiconsIcon icon={Cancel01Icon} size={24} color={colors.text} strokeWidth={2} />
          </Pressable>
          <Text accessibilityRole="header" style={styles.title}>{t('careWeek.title')}</Text>
          <View style={styles.close} />
        </View>
        <ScrollView contentContainerStyle={[styles.body, { paddingBottom: Math.max(24, insets.bottom) + 12 }]}>
          {visible && total > 0 && (
            <View style={styles.summary}>
              <View style={styles.sun}>
                <HugeiconsIcon icon={SunriseIcon} size={32} color={colors.accent} strokeWidth={1.8} />
              </View>
              <View style={styles.facts}>
                <Text style={styles.count}>
                  {current > 0 ? t('streakSheet.inARow', { count: current }) : t('careWeek.days', { count: total })}
                </Text>
                <Text style={styles.bodyText}>{t('streakSheet.longestA11y', { count: longest })}</Text>
                {current > 0 && <Text style={styles.bodyText}>{t('streak.total', { count: total })}</Text>}
              </View>
            </View>
          )}
          <CareCalendar summary={summary} showSpares={visible} />
          {visible && (
            <View style={styles.spares}>
              <HugeiconsIcon icon={Shield01Icon} size={23} color={colors.accent} strokeWidth={2} />
              <View style={styles.facts}>
                <Text style={styles.label}>{t('careWeek.spares', { available: spares })}</Text>
                <Text style={styles.bodyText}>{t('careWeek.howSpares')}</Text>
              </View>
            </View>
          )}
          <View>
            <CareStreakSwitch />
            <Text style={styles.bodyText}>{t('careWeek.rule')}</Text>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  sheet: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingTop: 14, paddingBottom: 6 },
  close: { width: target.min, height: target.min, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.6 },
  title: { ...fonts.semibold(19, -0.25), flex: 1, textAlign: 'center', color: colors.text },
  body: { paddingHorizontal: 22, paddingTop: 12, gap: 18 },
  summary: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  sun: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.accentSoft },
  facts: { flex: 1, gap: 3 },
  count: { ...fonts.bold(28, -0.65), color: colors.text, fontVariant: ['tabular-nums'] },
  label: { ...fonts.semibold(17), color: colors.text },
  bodyText: { ...fonts.regular(17), color: colors.text2 },
  spares: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, padding: 16, borderRadius: 18, borderCurve: 'continuous', backgroundColor: colors.surface2 },
});
