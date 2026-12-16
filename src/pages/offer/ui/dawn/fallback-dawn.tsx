import CloudOffIcon from '@hugeicons/core-free-icons/CloudOffIcon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { ActivityIndicator, Platform, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';

import type { StoreStateV3 } from '../../model/store-state';
import { dawnType } from './look';

export function FallbackDawn({ state }: { state: Exclude<StoreStateV3, 'ready'> }) {
  const t = useT();
  const loading = state === 'loading';
  const title = loading
    ? t('offer3.state.loading')
    : state === 'empty'
      ? t('offer3.state.noPlansTitle')
      : t(Platform.OS === 'android' ? 'offer3.state.unreachableTitleAndroid' : 'offer3.state.unreachableTitle');
  return (
    <View style={styles.body}>
      <View style={styles.symbol} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {loading
          ? <ActivityIndicator size="large" color={colors.accent} />
          : <HugeiconsIcon icon={CloudOffIcon} size={56} color={colors.text2} strokeWidth={1.4} />}
      </View>
      <Text style={styles.title} accessibilityRole="header" accessibilityLiveRegion="polite">{title}</Text>
      {!loading && <Text style={styles.message}>{t(state === 'empty' ? 'offer3.state.noPlansBody' : 'offer3.state.unreachableBody')}</Text>}
      <Text style={styles.message}>{t('dawnOffer.fallback.restoreHint')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 20, gap: 12 },
  symbol: { minHeight: 76, justifyContent: 'center' },
  title: { ...dawnType.title, textAlign: 'center', color: colors.text },
  message: { ...dawnType.body, textAlign: 'center', color: colors.text2 },
});
