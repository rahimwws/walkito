import Cancel01Icon from '@hugeicons/core-free-icons/Cancel01Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { askForPlans } from '@/entities/purchase';
import { colors, fonts, target } from '@/shared/config';
import { track } from '@/shared/lib/analytics';
import { useT } from '@/shared/lib/i18n';
import { FluentIcon } from '@/shared/ui/fluent-icon';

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
        <FluentIcon name="calendar" size={34} />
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
        <Text style={styles.ctaText} maxFontSizeMultiplier={1.3}>
          {t('home.weekOffer.cta')}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: 24, borderCurve: 'continuous', padding: 20, gap: 10 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { ...fonts.heavy(22, -0.3), color: colors.text, flex: 1 },
  close: { width: target.min, height: target.min, marginRight: -10, marginTop: -10, alignItems: 'center', justifyContent: 'center' },
  body: { ...fonts.regular(19), color: colors.text2 },
  cta: { minHeight: 52, borderRadius: 999, borderWidth: 2, borderColor: colors.ink, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  ctaText: { ...fonts.bold(19), color: colors.text },
  pressed: { opacity: 0.7 },
});
