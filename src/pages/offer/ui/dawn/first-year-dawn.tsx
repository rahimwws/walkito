import { StatusBar } from 'expo-status-bar';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { useColorScheme, useTokens } from '@/shared/lib/theme';
import { Action } from '@/shared/ui/dawn';
import { FluentIcon } from '@/shared/ui/fluent-icon';
import { MascotStill, giftRig } from '@/shared/ui/mascot';
import { ReplayMask } from '@/shared/ui/replay-mask';

import type { FirstYearOffer } from '../../model/gift';
import { BAR_SCALE, GUTTER, GUTTER_COMPACT, dawnType } from './look';
import { LegalRowDawn } from './terms-dawn';

type FirstYearProps = {
  offer: FirstYearOffer;
  busy: boolean;
  notice: string | null;
  onBuy: () => void;
  onRestore: () => void;
  onDecline: () => void;
};

export function FirstYearDawn({ offer, busy, notice, onBuy, onRestore, onDecline }: FirstYearProps) {
  const t = useT();
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const { colors: hex } = useTokens();
  const { height, fontScale } = useWindowDimensions();
  const compact = height < 760;
  const gutter = compact ? GUTTER_COMPACT : GUTTER;
  const inline = height < 650 || fontScale > 1.2 || (notice?.length ?? 0) > 110;
  const { intro, price } = offer;
  const footer = (
    <View style={[styles.footer, { paddingHorizontal: gutter, paddingBottom: Math.max(insets.bottom, 12) }]}>
      <Text style={styles.terms}>{t('paymentCare.firstYearTerms', { intro, price })}</Text>
      {notice != null && (
        <ReplayMask>
          <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.notice}>{notice}</Text>
        </ReplayMask>
      )}
      <Action
        label={busy ? t('offer3.cta.busy') : t('story.gift.buy', { intro })}
        onPress={onBuy}
        disabled={busy}
      />
      <LegalRowDawn busy={busy} onRestore={onRestore} />
    </View>
  );

  return (
    <View style={styles.full}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <View
        pointerEvents="none"
        style={[styles.wash, { experimental_backgroundImage: `linear-gradient(165deg, ${hex.accentSoft}, ${hex.bg})` }]}
      />
      <View style={{ paddingHorizontal: gutter, paddingTop: insets.top + 4 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: busy }}
          disabled={busy}
          onPress={onDecline}
          style={({ pressed }) => [styles.close, (pressed || busy) && styles.dim]}>
          <Text style={styles.closeText} maxFontSizeMultiplier={BAR_SCALE}>{t('story.gift.decline')}</Text>
        </Pressable>
      </View>
      <ScrollView style={styles.full} contentContainerStyle={styles.scroll}>
        <View style={[styles.content, { paddingHorizontal: gutter, gap: compact ? 10 : 16 }]}>
          <View style={styles.hero}>
            <MascotStill rig={giftRig} size={compact ? 100 : 146} surface={hex.accentSoft} />
            <Text accessibilityRole="header" style={styles.title}>{t('paymentCare.firstYear')}</Text>
          </View>
          <View style={styles.card}>
            <Text style={styles.normal}>{t('paymentCare.regularYear', { price })}</Text>
            <Text style={styles.amount} adjustsFontSizeToFit numberOfLines={2} minimumFontScale={0.6}>{intro}</Text>
            <Text style={styles.today}>{t('paymentCare.paidToday')}</Text>
          </View>
          <View style={styles.benefit}>
            <FluentIcon name="strength" size={26} />
            <Text style={styles.copy}>{t('personalOffer.sessions')}</Text>
          </View>
          <View style={styles.benefit}>
            <FluentIcon name="target" size={26} />
            <Text style={styles.copy}>{t('personalOffer.checks')}</Text>
          </View>
        </View>
        {inline && footer}
      </ScrollView>
      {!inline && footer}
    </View>
  );
}

const styles = StyleSheet.create({
  full: { flex: 1 },
  scroll: { flexGrow: 1 },
  wash: { position: 'absolute', top: 0, left: 0, right: 0, height: '68%' },
  close: { minHeight: 44, paddingHorizontal: 16, paddingVertical: 8, alignSelf: 'flex-end', justifyContent: 'center', borderRadius: 22, backgroundColor: colors.surface },
  closeText: { ...dawnType.bodyStrong, color: colors.text, textAlign: 'center' },
  dim: { opacity: 0.5 },
  content: { flexGrow: 1, paddingBottom: 16, justifyContent: 'center' },
  hero: { alignItems: 'center', gap: 6 },
  title: { ...dawnType.title, color: colors.text, textAlign: 'center' },
  card: { backgroundColor: colors.surface, borderColor: colors.accent, borderWidth: 2, borderRadius: 24, borderCurve: 'continuous', padding: 16, gap: 4 },
  normal: { ...dawnType.body, color: colors.text2, textAlign: 'center', textDecorationLine: 'line-through' },
  amount: { ...fonts.bold(44, -1.2), color: colors.text, textAlign: 'center' },
  today: { ...dawnType.bodyStrong, color: colors.accent, textAlign: 'center' },
  benefit: { flexDirection: 'row', gap: 12, paddingHorizontal: 4 },
  copy: { ...dawnType.body, flex: 1, color: colors.text },
  footer: { backgroundColor: colors.bg, paddingTop: 10, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.separator },
  terms: { ...dawnType.body, textAlign: 'center', color: colors.text, marginBottom: 12 },
  notice: { ...dawnType.bodyStrong, textAlign: 'center', color: colors.text, marginBottom: 10 },
});
