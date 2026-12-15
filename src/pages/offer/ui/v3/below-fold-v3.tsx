import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, ReduceMotion } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import * as Haptics from 'expo-haptics';

import type { PaywallPeriod, Plan } from '@/entities/purchase';
import { useT, type Key } from '@/shared/lib/i18n';
import { FluentIcon } from '@/shared/ui/fluent-icon';
import type { FluentName } from '@/shared/ui/fluent-icon';

import { pw, pwRadius, pwScale, pwType } from './look-v3';

const GETS: readonly { icon: FluentName; text: Key }[] = [
  { icon: 'calendar', text: 'offer3.get.plan' },
  { icon: 'sunrise', text: 'offer3.get.morning' },
  { icon: 'test', text: 'offer3.get.checks' },
  { icon: 'relief', text: 'offer3.get.flare' },
];

/** The App Store's reviews of Walkito, word for word, under the names they were posted with. */
const REVIEWS: readonly { author: string; text: Key }[] = [
  { author: 'AhmetAZ', text: 'story.reviews.ahmetaz' },
  { author: 'м осташисигта', text: 'story.reviews.great' },
  { author: 'Kolodi', text: 'story.reviews.kolodi' },
];

const TERMS: Readonly<Record<PaywallPeriod, Key>> = {
  annual: 'offer.termsAnnual',
  monthly: 'offer.termsMonthly',
  weekly: 'offer.termsWeekly',
  lifetime: 'offer.termsLifetime',
};

/** A five-pointed star, filled: the store's rating, which a stroke glyph reads as empty. */
function Star() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24">
      <Path
        d="M12 2.4l2.95 5.98 6.6.96-4.78 4.65 1.13 6.57L12 17.46l-5.9 3.1 1.13-6.57-4.78-4.65 6.6-.96L12 2.4z"
        fill={pw.star}
        stroke={pw.star}
        strokeWidth={1.2}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/**
 * For the reader who scrolls (spec E7), four short blocks and the terms: how
 * to cancel, what is in the plan, the App Store's three reviews, and the subscription
 * terms at the price each card shows. No carousel, no comparison table, no
 * second price.
 */
export function BelowFoldV3({ plans, onRedeemCode }: { plans: readonly { kind: PaywallPeriod; plan: Plan | null }[]; onRedeemCode?: () => void }) {
  const t = useT();
  const android = Platform.OS === 'android';
  const sold = plans.flatMap(({ kind, plan }) => (plan == null ? [] : [{ kind, price: plan.priceString }]));
  const renews = sold.length === 0 || sold.some((plan) => plan.kind !== 'lifetime');

  return (
    <Animated.View entering={FadeIn.duration(150).reduceMotion(ReduceMotion.System)} style={styles.block}>
      <View style={styles.card}>
        <Text style={styles.strong} maxFontSizeMultiplier={pwScale.text}>
          {t('offer3.cancelHelp.title')}
        </Text>
        <Text style={styles.soft} maxFontSizeMultiplier={pwScale.text}>
          {t(android ? 'offer.trial.cancelHowAndroid' : 'offer.trial.cancelHow')}
        </Text>
      </View>
      <Text style={[styles.soft, styles.centred]} maxFontSizeMultiplier={pwScale.text}>
        {t('offer.freeLine')}
      </Text>

      <Text accessibilityRole="header" style={styles.section} maxFontSizeMultiplier={pwScale.text}>
        {t('offer3.get.title')}
      </Text>
      <View style={[styles.card, styles.gets]}>
        {GETS.map((get) => (
          <View key={get.text} style={styles.get}>
            <FluentIcon name={get.icon} size={26} />
            <Text style={styles.getText} maxFontSizeMultiplier={pwScale.text}>
              {t(get.text)}
            </Text>
          </View>
        ))}
      </View>

      <Text accessibilityRole="header" style={styles.section} maxFontSizeMultiplier={pwScale.text}>
        {t('story.reviews.title')}
      </Text>
      {REVIEWS.map((review) => (
        <View key={review.author} style={styles.card}>
          <View accessible accessibilityLabel={t('story.reviews.stars')} style={styles.stars}>
            {[0, 1, 2, 3, 4].map((i) => (
              <Star key={i} />
            ))}
          </View>
          <Text style={styles.review} maxFontSizeMultiplier={pwScale.text}>
            {t(review.text)}
          </Text>
          <Text style={styles.soft} maxFontSizeMultiplier={pwScale.text}>
            {review.author + ' · ' + t('story.reviews.from')}
          </Text>
        </View>
      ))}
      <Text style={styles.soft} maxFontSizeMultiplier={pwScale.text}>
        {t('offer.builtBody')}
      </Text>

      <View style={styles.terms}>
        {sold.map((plan) => (
          <Text key={plan.kind} style={styles.soft} maxFontSizeMultiplier={pwScale.text}>
            {t(TERMS[plan.kind] as 'offer.termsMonthly', { price: plan.price })}
          </Text>
        ))}
        {renews && (
          <Text style={styles.soft} maxFontSizeMultiplier={pwScale.text}>
            {t(android ? 'offer.termsRenewalAndroid' : 'offer.termsRenewal')}
          </Text>
        )}
      </View>

      {onRedeemCode != null && (
        <Pressable
          accessibilityRole="button"
          style={styles.code}
          onPress={() => {
            void Haptics.selectionAsync();
            onRedeemCode();
          }}>
          <Text style={styles.codeText} maxFontSizeMultiplier={pwScale.text}>
            {t('offer.haveCode')}
          </Text>
        </Pressable>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  block: { gap: 12 },
  card: { paddingVertical: 16, paddingHorizontal: 18, borderRadius: pwRadius.card, borderCurve: 'continuous', backgroundColor: pw.card, gap: 4 },
  strong: { ...pwType.fineStrong, color: pw.ink },
  soft: { ...pwType.fine, color: pw.inkSoft },
  centred: { textAlign: 'center' },
  section: { ...pwType.section, color: pw.ink, marginTop: 10 },
  gets: { paddingVertical: 6, gap: 0 },
  get: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  getText: { ...pwType.fine, color: pw.ink, flex: 1 },
  stars: { flexDirection: 'row', gap: 4, marginBottom: 6 },
  review: { ...pwType.body, color: pw.ink, marginBottom: 6 },
  terms: { gap: 6, marginTop: 4 },
  code: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  codeText: { ...pwType.fineStrong, color: pw.violet },
});
