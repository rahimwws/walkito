import { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { takeWelcomeOwed } from '@/entities/purchase';
import { colors, fonts } from '@/shared/config';
import { track } from '@/shared/lib/analytics';
import { useT } from '@/shared/lib/i18n';
import { Action } from '@/shared/ui/dawn';
import { FluentIcon } from '@/shared/ui/fluent-icon';
import { REPLAY_MASK } from '@/shared/ui/replay-mask';

export function TrialStart() {
  const t = useT();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    track('purchase_welcome_viewed');
  }, []);

  const start = () => {
    track('purchase_welcome_started');
    takeWelcomeOwed();
  };

  return (
    <View style={[styles.page, { paddingTop: insets.top, paddingBottom: Math.max(16, insets.bottom) }]} {...REPLAY_MASK}>
      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        <FluentIcon name="seedling" size={52} />
        <Text accessibilityRole="header" style={styles.title}>{t('trialPath.start')}</Text>
        <Text style={styles.text}>{t('v3.intake.choose')}</Text>
      </ScrollView>
      <Action label={t('onboarding.cta.continue')} onPress={start} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, paddingHorizontal: 22 },
  content: { flexGrow: 1, justifyContent: 'center', paddingVertical: 24, gap: 20 },
  title: { ...fonts.bold(32, -0.6), color: colors.text },
  text: { ...fonts.regular(19), color: colors.text2 },
});
