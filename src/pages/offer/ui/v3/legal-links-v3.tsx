import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { LEGAL, v3MaxScale, v3Palette, v3Space, v3Type } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';

const SLOP = { top: v3Space.md, bottom: v3Space.md, left: v3Space.sm, right: v3Space.sm };

/**
 * Terms of use, Privacy policy and Restore purchases under the v3 paywall's
 * button: the classic `LegalLinks` in the v3 look. Apple wants both documents
 * and the restore reachable from the purchase screen itself, so they stand
 * with the button and never scroll away.
 *
 * The one text in v3 under 17: 15, and it grows no further than the button's
 * own cap, so the action area cannot take the screen at a large text size.
 */
export function LegalLinksV3({ onRestore, disabled = false }: { onRestore: () => void; disabled?: boolean }) {
  const t = useT();
  const open = (url: string) => {
    Linking.openURL(url).catch(() => {});
  };
  return (
    <View style={styles.row}>
      <Pressable accessibilityRole="link" hitSlop={SLOP} onPress={() => open(LEGAL.terms)}>
        <Text style={styles.link} maxFontSizeMultiplier={v3MaxScale.button}>
          {t('offer.linkTerms')}
        </Text>
      </Pressable>
      <Pressable accessibilityRole="link" hitSlop={SLOP} onPress={() => open(LEGAL.privacy)}>
        <Text style={styles.link} maxFontSizeMultiplier={v3MaxScale.button}>
          {t('offer.linkPrivacy')}
        </Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} hitSlop={SLOP} onPress={onRestore}>
        <Text style={styles.link} maxFontSizeMultiplier={v3MaxScale.button}>
          {t('offer.restore')}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: v3Space.lg, rowGap: v3Space.xs },
  link: { ...v3Type.legal, color: v3Palette.inkMuted },
});
