import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { LEGAL } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';

import { pw, pwScale, pwSize, pwType } from './look-v3';

/**
 * Restore purchases, Terms and Privacy under the button (spec E6): three
 * links 22 apart, 36 tall with a 44 pt tap, wrapping to a second row when a
 * language needs it. They stand with the button and never scroll away: Apple
 * wants both documents and the restore reachable from the purchase step, and
 * a returning subscriber must find Restore without looking for it. The row's
 * text takes no more than 1.2 of the system size, so it cannot take the screen.
 */
export function LegalLinksV3({ onRestore, disabled = false }: { onRestore: () => void; disabled?: boolean }) {
  const t = useT();
  const open = (url: string) => {
    Linking.openURL(url).catch(() => {});
  };
  return (
    <View style={styles.row}>
      <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} hitSlop={SLOP} onPress={onRestore}>
        <Text style={styles.link} maxFontSizeMultiplier={pwScale.legal}>
          {t('offer.restore')}
        </Text>
      </Pressable>
      <Pressable accessibilityRole="link" accessibilityLabel={t('offer.linkTerms')} hitSlop={SLOP} onPress={() => open(LEGAL.terms)}>
        <Text style={styles.link} maxFontSizeMultiplier={pwScale.legal}>
          {t('offer3.legal.terms')}
        </Text>
      </Pressable>
      <Pressable accessibilityRole="link" accessibilityLabel={t('offer.linkPrivacy')} hitSlop={SLOP} onPress={() => open(LEGAL.privacy)}>
        <Text style={styles.link} maxFontSizeMultiplier={pwScale.legal}>
          {t('offer3.legal.privacy')}
        </Text>
      </Pressable>
    </View>
  );
}

const SLOP = { top: 4, bottom: 4, left: 6, right: 6 };

const styles = StyleSheet.create({
  row: { minHeight: pwSize.legalRow, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', columnGap: 22 },
  link: { ...pwType.legal, color: pw.inkSoft },
});
