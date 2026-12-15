import { Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, LEGAL } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';

import { BAR_SCALE, dawnType } from './look';

export function TermsDawn({ trial }: { trial: boolean }) {
  const t = useT();
  const android = Platform.OS === 'android';
  return (
    <View style={styles.terms}>
      <Text style={styles.label} accessibilityRole="header">{t('dawnOffer.terms.title')}</Text>
      <Text style={styles.copy}>
        {t(android ? 'offer.termsRenewalAndroid' : trial ? 'paymentCare.cancelTrial' : 'offer.termsRenewal')}
      </Text>
      <Text style={styles.copy}>{t(android ? 'offer.trial.cancelHowAndroid' : 'offer.trial.cancelHow')}</Text>
    </View>
  );
}

export function LegalRowDawn({ busy, onRestore }: { busy: boolean; onRestore: () => void }) {
  const t = useT();
  return (
    <View style={styles.legal}>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={t('offer.linkTerms')}
        style={linkStyle}
        onPress={() => void Linking.openURL(LEGAL.terms).catch(() => {})}>
        <Text style={styles.copy} maxFontSizeMultiplier={BAR_SCALE}>{t('offer3.legal.terms')}</Text>
      </Pressable>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={t('offer.linkPrivacy')}
        style={linkStyle}
        onPress={() => void Linking.openURL(LEGAL.privacy).catch(() => {})}>
        <Text style={styles.copy} maxFontSizeMultiplier={BAR_SCALE}>{t('offer3.legal.privacy')}</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('offer.restore')}
        accessibilityState={{ disabled: busy }}
        disabled={busy}
        style={linkStyle}
        onPress={onRestore}>
        <Text style={styles.copy} maxFontSizeMultiplier={BAR_SCALE}>{t('paymentCare.restore')}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  terms: { gap: 4 },
  label: { ...dawnType.bodyStrong, color: colors.text },
  copy: { ...dawnType.body, color: colors.text2 },
  legal: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', columnGap: 16 },
  link: { minHeight: 44, minWidth: 44, alignItems: 'center', justifyContent: 'center' },
  dim: { opacity: 0.6 },
});

const linkStyle = ({ pressed }: { pressed: boolean }) => [styles.link, pressed && styles.dim];
