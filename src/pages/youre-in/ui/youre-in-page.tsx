import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { BackHandler, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fonts } from '@/shared/config';
import { track } from '@/shared/lib/analytics';
import { useT } from '@/shared/lib/i18n';
import { Action } from '@/shared/ui/dawn';

export function YoureInPage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const t = useT();

  useEffect(() => {
    track('purchase_welcome_viewed');
    const back = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => back.remove();
  }, []);

  const start = () => {
    track('purchase_welcome_started');
    router.dismissTo('/');
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        <View style={styles.mark}>
          <HugeiconsIcon icon={Tick02Icon} size={46} color={colors.accent} strokeWidth={2.5} />
        </View>
        <Text style={styles.title} accessibilityRole="header">
          {t('offer.welcome.title')}
        </Text>
        <Text style={styles.line}>{t('v3.intake.choose')}</Text>
      </ScrollView>
      <Action label={t('relief.tab')} onPress={start} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 24 },
  mark: { width: 84, height: 84, borderRadius: 42, backgroundColor: colors.accentSoft, justifyContent: 'center', alignItems: 'center' },
  content: { flexGrow: 1, justifyContent: 'center', gap: 16 },
  title: { ...fonts.bold(34, -0.4), color: colors.text, marginTop: 16 },
  line: { ...fonts.regular(19), color: colors.text2 },
});
