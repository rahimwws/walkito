import ArrowDown01Icon from '@hugeicons/core-free-icons/ArrowDown01Icon';
import ArrowLeft02Icon from '@hugeicons/core-free-icons/ArrowLeft02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { AccessibilityInfo, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, FadeOut, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { leadGoal, useIntake, useStory } from '@/entities/profile';
import { useGentleDay } from '@/features/gentle-day';
import { useZones } from '@/features/next-session/zones';
import { dim, movementPause, out, Sheet } from '@/features/onboarding-offer';
import { fonts, LEGAL, v3MaxScale } from '@/shared/config';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { useHoldLight } from '@/shared/lib/theme';
import { ReplayMask } from '@/shared/ui/replay-mask';

import { checkoutReceipt, checkoutScene } from '../../model/checkout';
import type { FirstYearOffer } from '../../model/gift';
import { STORE_PATIENCE_MS, type StoreStateV3 } from '../../model/store-state';
import type { PlansStepProps } from '../plans-step';
import { CheckoutHero } from './hero';
import { checkout as c } from './palette';
import { ChargeSummary, GiftCard, PlanCard } from './plan-card';

type Props = Pick<PlansStepProps, 'rows' | 'selected' | 'onSelect' | 'busy' | 'notice' | 'onBuy' | 'onRestore' | 'onRedeemCode'> & {
  now: number;
  alternative: FirstYearOffer | null;
  storeState: StoreStateV3;
  onRetry: () => void;
  onSkip: () => void;
  onBack?: () => void;
  inModal: boolean;
  sessionTitle?: string;
  routine?: string;
};

function CheckoutScreen() {
  useHoldLight();
  return <Stack.Screen options={{ statusBarStyle: 'dark' }} />;
}

export function Checkout({
  inModal, sessionTitle, routine,
  now, rows, selected, alternative, busy, notice, storeState, onSelect, onBuy, onRetry, onSkip, onBack, onRestore, onRedeemCode,
}: Props) {
  const t = useT();
  const language = useLanguage();
  const reduce = useReducedMotion();
  const { top, bottom, left, right } = useSafeAreaInsets();
  const { width, height, fontScale } = useWindowDimensions();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [other, setOther] = useState(false);
  const [viewport, setViewport] = useState(0);
  const [body, setBody] = useState(0);
  const redeem = useRef(false);
  const [late, setLate] = useState(false);
  const intake = useIntake();
  const story = useStory();
  const zones = useZones();
  const paused = useGentleDay() || movementPause(intake) != null;
  const scene = checkoutScene({
    paused, routine,
    goal: story?.goals.length ? leadGoal(story.goals) : intake?.goal ?? undefined,
    role: intake?.role ?? intake?.sport,
    pain: zones.length > 0 || !!intake?.morningPain,
  });
  const android = Platform.OS === 'android';
  const discount = alternative != null;
  const options = rows.flatMap(({ kind, plan }) => plan && !discount
    ? [{ kind, receipt: checkoutReceipt(kind, plan, now, language, t, android) }]
    : []);
  const receipt = alternative
    ? checkoutReceipt('annual', alternative.plan, now, language, t, android)
    : options.find((option) => option.kind === selected)?.receipt;
  const loading = storeState === 'loading' && !late;
  const fallback = t(loading ? 'offer3.state.loading' : 'paymentCare.plansUnavailable');
  const title = paused ? t('paymentCare.ready') : receipt?.title ?? fallback;
  const highlight = !paused && receipt?.highlight;
  const at = highlight ? title.indexOf(highlight) : -1;
  const subtitle = paused ? t('paymentCare.pause')
    : !receipt ? loading ? null : t('offer3.state.unreachableBody')
    : sessionTitle ? t('paymentCare.session', { title: sessionTitle })
    : t(discount ? 'paymentCare.guided' : 'paymentCare.all');
  const action = busy ? t('offer3.cta.busy') : receipt?.action ?? t(loading ? 'offer3.state.loading' : 'offer3.state.retry');
  const terms = discount && receipt ? t('paymentCare.firstYearTerms', { intro: receipt.due, price: receipt.price }) : receipt?.terms;
  const showPlans = options.length > 1 ? () => setOther(true) : undefined;
  const inlineFooter = inModal ? height < 740 || fontScale > 1.15 : height < 560 || fontScale > 1.3;
  const fitHero = inModal && !inlineFooter;
  const gutter = width < 375 ? 16 : 23;

  useEffect(() => {
    if (storeState !== 'loading') {
      setLate(false);
      return;
    }
    const timer = setTimeout(() => setLate(true), STORE_PATIENCE_MS);
    return () => clearTimeout(timer);
  }, [storeState]);
  useEffect(() => {
    if (!notice) return;
    AccessibilityInfo.announceForAccessibility(notice);
    scroll.current?.scrollToEnd({ animated: !reduce });
  }, [notice, reduce]);
  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: !reduce });
  }, [selected, reduce]);

  const code = onRedeemCode && !discount && (
    <Pressable accessibilityRole="button" disabled={busy} style={link}
      onPress={() => {
        if (!other) return onRedeemCode();
        redeem.current = true;
        setOther(false);
      }}>
      <Text maxFontSizeMultiplier={v3MaxScale.button} style={s.legalText}>{t('offer.haveCode')}</Text>
    </Pressable>
  );
  const footer = (
    <View style={[s.footer, { paddingHorizontal: gutter - 1, paddingBottom: Math.max(8, bottom) }]}>
      {terms && <Text maxFontSizeMultiplier={v3MaxScale.chrome} style={s.terms}>{terms}</Text>}
      <Primary label={action} onPress={receipt ? onBuy : onRetry} disabled={busy || loading || other} />
      <View style={s.legal}>
        <Pressable accessibilityRole="link" style={link} onPress={() => void Linking.openURL(LEGAL.terms).catch(() => {})}>
          <Text maxFontSizeMultiplier={v3MaxScale.chrome} style={s.legalText}>{t('offer3.legal.terms')}</Text>
        </Pressable>
        <Pressable accessibilityRole="link" style={link} onPress={() => void Linking.openURL(LEGAL.privacy).catch(() => {})}>
          <Text maxFontSizeMultiplier={v3MaxScale.chrome} style={s.legalText}>{t('offer3.legal.privacy')}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" style={link} disabled={busy} onPress={onRestore}>
          <Text maxFontSizeMultiplier={v3MaxScale.chrome} style={s.legalText}>{t('paymentCare.restore')}</Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <ReplayMask style={[s.page, { paddingTop: top + 1, paddingLeft: left, paddingRight: right }]}>
      <View pointerEvents="none" style={[s.sky, { height: top + 62 }]} />
      {!inModal && <CheckoutScreen />}
      <StatusBar style="dark" />
      <View style={s.frame}>
        <View style={[s.nav, { paddingHorizontal: gutter }]}>
          {!inModal && (
            <>
              <View style={s.side}>
                {onBack && !discount && (
                  <Pressable accessibilityRole="button" accessibilityLabel={t('common.back')} disabled={busy}
                    onPress={onBack} style={({ pressed }) => [s.back, dim({ pressed })]}>
                    <HugeiconsIcon icon={ArrowLeft02Icon} size={25} color={c.ink} strokeWidth={1.8} />
                  </Pressable>
                )}
              </View>
              {!discount && (
                <View accessible accessibilityLabel={t('paymentCare.page')} style={s.dots}>
                  <View style={s.dot} /><View style={s.step} />
                </View>
              )}
            </>
          )}
          <View style={s.side}>
            <Pressable accessibilityRole="button" disabled={busy} onPress={onSkip}
              style={({ pressed }) => [s.skip, dim({ pressed: pressed || busy })]}>
              <Text maxFontSizeMultiplier={v3MaxScale.button} style={s.skipLabel}>{t(discount ? 'paymentCare.noThanks' : 'offer3.notNow')}</Text>
            </Pressable>
          </View>
        </View>
        <ScrollView ref={scroll} style={s.scroll} contentContainerStyle={s.content} contentInsetAdjustmentBehavior="never"
          onLayout={fitHero ? e => setViewport(e.nativeEvent.layout.height) : undefined}
          showsVerticalScrollIndicator={false}>
          <CheckoutHero scene={scene} discount={discount} active={!other}
            availableHeight={fitHero && viewport && body ? viewport - body : undefined} />
          <View style={{ paddingHorizontal: gutter }} onLayout={fitHero ? e => setBody(e.nativeEvent.layout.height) : undefined}>
            <Animated.Text maxFontSizeMultiplier={v3MaxScale.display} key={title} entering={reduce ? undefined : FadeIn.duration(160)}
              exiting={reduce ? undefined : FadeOut.duration(160)} accessibilityRole="header" accessibilityLabel={title}
              style={[s.title, discount && s.giftTitle]}>
              {highlight && at >= 0 ? (
                <>{title.slice(0, at)}<Text maxFontSizeMultiplier={v3MaxScale.display} style={s.accent}>{highlight}</Text>{title.slice(at + highlight.length)}</>
              ) : title}
            </Animated.Text>
            {subtitle && <Text maxFontSizeMultiplier={v3MaxScale.body} style={s.subtitle}>{subtitle}</Text>}
            {paused && !receipt && <Text maxFontSizeMultiplier={v3MaxScale.body} style={s.subtitle} accessibilityLiveRegion="polite">{fallback}</Text>}
            {receipt && (discount ? <GiftCard receipt={receipt} /> : <PlanCard receipt={receipt} busy={busy} onPress={showPlans} />)}
            {showPlans ? (
              <Pressable accessibilityRole="button" accessibilityState={{ expanded: other }} disabled={busy} onPress={showPlans}
                style={({ pressed }) => [s.other, dim({ pressed })]}>
                <Text maxFontSizeMultiplier={v3MaxScale.button} style={s.label}>{t('paymentCare.otherPlans')}</Text>
                <HugeiconsIcon icon={ArrowDown01Icon} size={18} color={c.ink} />
              </Pressable>
            ) : code}
            {receipt && !discount && <ChargeSummary receipt={receipt} />}
            {notice && <Text maxFontSizeMultiplier={v3MaxScale.body} accessibilityRole="alert" accessibilityLiveRegion="polite" style={s.notice}>{notice}</Text>}
          </View>
          {inlineFooter && footer}
        </ScrollView>
        {!inlineFooter && footer}
      </View>
      <Sheet visible={other} title={t('paymentCare.otherPlans')} onClose={() => setOther(false)}
        onDismiss={() => {
          if (!redeem.current) return;
          redeem.current = false;
          onRedeemCode?.();
        }}>
        <View accessibilityRole="radiogroup" style={s.options}>
          {options.map(({ kind, receipt: item }) => (
            <PlanCard key={kind} receipt={item} checked={selected === kind} busy={busy} onPress={() => {
              setOther(false);
              onSelect(kind);
            }} />
          ))}
        </View>
        {code}
      </Sheet>
    </ReplayMask>
  );
}

export function Primary({ label, onPress, disabled, billedPrice }: {
  label: string; onPress: () => void; disabled: boolean; billedPrice?: string;
}) {
  const at = billedPrice ? label.indexOf(billedPrice) : -1;
  const reduce = useReducedMotion();
  const scale = useSharedValue(1);
  const motion = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  const press = (to: number) => {
    if (!reduce) scale.set(withTiming(to, { duration: 110, easing: out }));
  };
  return (
    <Animated.View style={motion}>
      <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled}
        onPressIn={() => press(0.97)} onPressOut={() => press(1)} onPress={onPress}
        style={({ pressed }) => [s.primary, dim({ pressed: disabled || (reduce && pressed) })]}>
        <Text maxFontSizeMultiplier={v3MaxScale.button} style={s.primaryLabel}>
          {billedPrice && at >= 0 ? (
            <>{label.slice(0, at)}<Text maxFontSizeMultiplier={v3MaxScale.button} style={s.billed}>{billedPrice}</Text>{label.slice(at + billedPrice.length)}</>
          ) : label}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: c.page },
  sky: { position: 'absolute', left: 0, right: 0, top: 0, backgroundColor: c.plate },
  frame: { flex: 1, width: '100%', maxWidth: 600, alignSelf: 'center' },
  nav: { backgroundColor: c.plate, flexDirection: 'row', alignItems: 'center' },
  side: { flex: 1 },
  back: { width: 44, height: 44, marginLeft: -10, alignItems: 'center', justifyContent: 'center' },
  dots: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: c.dot },
  step: { width: 23, height: 8, borderRadius: 4, backgroundColor: c.accent },
  skip: { alignSelf: 'flex-end', borderRadius: 24, paddingHorizontal: 18, paddingVertical: 9, minHeight: 44, justifyContent: 'center', backgroundColor: c.white },
  skipLabel: { ...fonts.medium(17, -0.38), color: c.ink, textAlign: 'center' },
  scroll: { flex: 1 },
  content: { flexGrow: 1 },
  title: { ...fonts.bold(32, -1.3), lineHeight: 38, marginTop: 12, color: c.ink, textAlign: 'center' },
  giftTitle: { ...fonts.bold(30, -1.2) },
  accent: { color: c.onAccent, backgroundColor: c.accent },
  subtitle: { ...fonts.regular(17, -0.38), lineHeight: 23, marginTop: 8, marginBottom: 24, color: c.secondary, textAlign: 'center' },
  other: { minHeight: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  label: { ...fonts.regular(17, -0.38), color: c.ink, flexShrink: 1 },
  options: { gap: 11 },
  notice: { ...fonts.medium(17, -0.3), color: c.onAccent, textAlign: 'center', marginVertical: 12 },
  footer: { paddingTop: 10, flexGrow: 0 },
  terms: { ...fonts.regular(16, -0.25), lineHeight: 21, color: c.ink, textAlign: 'center', marginBottom: 14 },
  primary: { minHeight: 56, borderRadius: 28, backgroundColor: c.accent, justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  primaryLabel: { ...fonts.semibold(18, -0.45), textAlign: 'center', color: c.onAccent },
  billed: fonts.bold(21, -0.5),
  legal: { marginTop: 6, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-evenly', columnGap: 10 },
  link: { minHeight: 44, minWidth: 44, alignItems: 'center', justifyContent: 'center' },
  legalText: { ...fonts.regular(16, -0.25), color: c.secondary, textAlign: 'center' },
});
const link = ({ pressed }: { pressed: boolean }) => [s.link, dim({ pressed })];
