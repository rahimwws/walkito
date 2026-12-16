import Cancel01Icon from '@hugeicons/core-free-icons/Cancel01Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { askForPlans } from '@/entities/purchase';
import { colors, fonts, target } from '@/shared/config';
import { track } from '@/shared/lib/analytics';
import { useT } from '@/shared/lib/i18n';
import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';

import { dismissWeekOffer } from '../model/week-offer';

/**
 * The one offer on Home, and only after the first session is on record: the
 * personal week, said in what it does (the plan's sessions after Day 1, shaped
 * by how the first steps feel) and not in a price. It opens the plans over
 * Home like any other locked thing, and it closes with its own cross, for
 * today. It is never a pop-up and never raised by something being declined.
 */
export function WeekOfferCard() {
  const t = useT();
  useEffect(() => {
    track('week_offer_shown');
  }, []);
  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <Text style={styles.title} accessibilityRole="header" maxFontSizeMultiplier={1.4}>
          {t('home.weekOffer.title')}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('home.weekOffer.close')}
          hitSlop={10}
          onPress={() => {
            void Haptics.selectionAsync();
            track('week_offer_dismissed');
            dismissWeekOffer();
          }}
          style={styles.close}>
          <HugeiconsIcon icon={Cancel01Icon} size={22} color={colors.text2} strokeWidth={2.2} />
        </Pressable>
      </View>
      <Text style={styles.body} maxFontSizeMultiplier={1.4}>
        {t('home.weekOffer.body')}
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          void Haptics.selectionAsync();
          track('week_offer_opened');
          askForPlans('week');
        }}
        style={({ pressed }) => [styles.cta, pressed && styles.pressed]}>
        <Text style={styles.ctaText}>{t('home.weekOffer.cta')}</Text>
        <HugeiconsIcon icon={ArrowRight01Icon} color={colors.accent} size={19} strokeWidth={2.3} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: 20, paddingTop: 16, borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.separator },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { ...fonts.bold(22, -0.45), color: colors.text, flex: 1 },
  close: { width: target.min, height: target.min, marginRight: -10, marginTop: -10, alignItems: 'center', justifyContent: 'center' },
  body: { ...fonts.regular(17, -0.2), color: colors.text2 },
  cta: { flexDirection: 'row', minHeight: 46, gap: 4, alignItems: 'center', alignSelf: 'flex-start' },
  ctaText: { ...fonts.semibold(17), color: colors.accent },
  pressed: { opacity: 0.7 },
});
