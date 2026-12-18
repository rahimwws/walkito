import ArrowDown01Icon from '@hugeicons/core-free-icons/ArrowDown01Icon';
import ArrowRight02Icon from '@hugeicons/core-free-icons/ArrowRight02Icon';
import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { AccessibilityInfo, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { FadeInDown, FadeInRight, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useIntake, useStory } from '@/entities/profile';
import { useGentleDay } from '@/features/gentle-day';
import { Action, dim, mint, movementPause, out, Sheet } from '@/features/onboarding-offer';
import { fonts, LEGAL } from '@/shared/config';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { useHoldDark } from '@/shared/lib/theme';
import { ReplayMask } from '@/shared/ui/replay-mask';

import { checkoutReceipt, featuredSession, type Receipt } from '../../model/checkout';
import type { FirstYearOffer } from '../../model/gift';
import { STORE_PATIENCE_MS, type StoreStateV3 } from '../../model/store-state';
import type { PlansStepProps } from '../plans-step';
import { Gallery } from './gallery';

const rise = FadeInDown.withInitialValues({ transform: [{ translateY: 14 }] }).duration(410).delay(120).easing(out);
const enter = FadeInRight.withInitialValues({ transform: [{ translateX: 16 }] }).duration(290).easing(out);
const heading = FadeInDown.withInitialValues({ transform: [{ translateY: 14 }] }).duration(310).easing(out);

type Props = Pick<PlansStepProps, 'rows' | 'selected' | 'onSelect' | 'busy' | 'notice' | 'onBuy' | 'onRestore' | 'onRedeemCode'> & {
  now: number;
  alternative: FirstYearOffer | null;
  storeState: StoreStateV3;
  onRetry: () => void;
  onSkip: () => void;
};

export function Checkout({
  now, rows, selected, alternative, busy, notice, storeState, onSelect, onBuy, onRetry, onSkip, onRestore, onRedeemCode,
}: Props) {
  useHoldDark();
  const t = useT();
  const language = useLanguage();
  const reduce = useReducedMotion();
  const { top, bottom } = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [other, setOther] = useState(false);
  const redeem = useRef(false);
  const [late, setLate] = useState(false);
  const intake = useIntake();
  const paused = useGentleDay() || movementPause(intake) != null;
  const first = featuredSession(useStory()?.goals[0], intake?.role);
  const android = Platform.OS === 'android';
  const discount = alternative != null;
  const options = rows.flatMap(({ kind, plan }) => plan && !discount
    ? [{ kind, receipt: checkoutReceipt(kind, plan, now, language, t, android) }]
    : []);
  const receipt = alternative
    ? checkoutReceipt('annual', alternative.plan, now, language, t, android)
    : options.find((option) => option.kind === selected)?.receipt;
  const loading = storeState === 'loading' && !late;
  const title = paused ? t('paymentCare.ready') : receipt?.title ?? t('paymentCare.access');
  const sub = paused ? t('paymentCare.pause')
    : discount && rows.some(({ plan }) => plan?.intro?.kind === 'free-trial') ? t('paymentCare.instead')
    : first === 'pre_run' ? t('paymentCare.running')
    : first === 'at_work' ? t('paymentCare.shift') : t('paymentCare.all');
  const fallback = loading ? t('offer3.state.loading') : storeState === 'empty' ? t('offer3.state.noPlansTitle')
    : t(android ? 'offer3.state.unreachableTitleAndroid' : 'offer3.state.unreachableTitle');
  const action = busy ? t('offer3.cta.busy') : receipt?.action ?? t(loading ? 'offer3.state.loading' : 'offer3.state.retry');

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
      <Text style={s.legalText}>{t('offer.haveCode')}</Text>
    </Pressable>
  );

  return (
    <ReplayMask style={[s.page, { paddingTop: Math.max(top, height < 740 ? 8 : 55) }]}>
      <Stack.Screen options={{ statusBarStyle: 'light' }} />
      <StatusBar style="light" />
      <Animated.View style={s.full} entering={reduce ? undefined : enter}>
        <View style={s.nav}>
          <Text style={s.wordmark} maxFontSizeMultiplier={1.4}>{t('splash.wordmark')}</Text>
          <Pressable accessibilityRole="button" disabled={busy} onPress={onSkip}
            style={({ pressed }) => [s.skip, (pressed || busy) && s.dim]}>
            <Text style={s.label}>{t(discount ? 'paymentCare.noThanks' : 'offer3.notNow')}</Text>
            {!discount && <HugeiconsIcon icon={ArrowRight02Icon} size={18} color="#FFF" />}
          </Pressable>
        </View>
        <ScrollView ref={scroll} contentContainerStyle={[s.content, { paddingBottom: Math.max(12, bottom) }]}
          contentInsetAdjustmentBehavior="never" showsVerticalScrollIndicator={false}>
          <View style={s.intro}>
            <Animated.Text key={title} entering={reduce ? undefined : heading} accessibilityRole="header"
              style={[s.title, width < 375 && s.smallTitle]}>{title}</Animated.Text>
            <Text style={s.subtitle}>{sub}</Text>
          </View>
          <Gallery first={first} discount={discount} paused={paused} disabled={busy} />
          <Animated.View key={receipt ? selected : 'fallback'} style={s.receipt} entering={reduce ? undefined : rise}>
            {receipt ? <Bill receipt={receipt} /> : <Text style={s.status} accessibilityLiveRegion="polite">{fallback}</Text>}
          </Animated.View>
          {options.length > 1 ? (
            <Pressable accessibilityRole="button" accessibilityState={{ expanded: other }} disabled={busy} onPress={() => setOther(true)}
              style={({ pressed }) => [s.other, pressed && s.dim]}>
              <Text style={s.label}>{t('paymentCare.otherPlans')}</Text>
              <HugeiconsIcon icon={ArrowDown01Icon} size={18} color="#FFF" />
            </Pressable>
          ) : code}
          <View style={s.footer}>
            {notice && <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={s.notice}>{notice}</Text>}
            {receipt && <Text style={s.terms}>{receipt.terms}</Text>}
            <Action arrow={!!receipt} onPress={receipt ? onBuy : onRetry} disabled={busy || loading || other} label={action} />
            <View style={s.legal}>
              <Pressable accessibilityRole="button" style={link} disabled={busy} onPress={onRestore}>
                <Text style={s.legalText}>{t('paymentCare.restore')}</Text>
              </Pressable>
              <Pressable accessibilityRole="link" style={link} onPress={() => void Linking.openURL(LEGAL.terms).catch(() => {})}>
                <Text style={s.legalText}>{t('offer3.legal.terms')}</Text>
              </Pressable>
              <Pressable accessibilityRole="link" style={link} onPress={() => void Linking.openURL(LEGAL.privacy).catch(() => {})}>
                <Text style={s.legalText}>{t('offer3.legal.privacy')}</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </Animated.View>
      <Sheet visible={other} title={t('paymentCare.otherPlans')} onClose={() => setOther(false)}
        onDismiss={() => {
          if (!redeem.current) return;
          redeem.current = false;
          onRedeemCode?.();
        }}>
        <View accessibilityRole="radiogroup" style={s.options}>
          {options.map(({ kind, receipt: item }) => (
            <Pressable key={kind} accessibilityRole="radio" accessibilityState={{ checked: selected === kind }} disabled={busy}
              onPress={() => {
                setOther(false);
                onSelect(kind);
              }}
              style={({ pressed }) => [s.option, selected === kind && s.checked, pressed && s.dim]}>
              <View style={s.full}>
                <Text style={s.name}>{item.name}</Text>
                <Text style={s.detail}>{item.option}</Text>
              </View>
              {selected === kind && <HugeiconsIcon icon={Tick02Icon} size={23} color={mint} strokeWidth={2} />}
            </Pressable>
          ))}
        </View>
        {code}
      </Sheet>
    </ReplayMask>
  );
}

function Bill({ receipt }: { receipt: Receipt }) {
  const t = useT();
  const { name, total, amount, due, note } = receipt;
  const at = total.indexOf(amount);
  return (
    <>
      <View style={s.row}>
        <Text style={s.period}>{name}</Text>
        <Text style={s.rate} accessibilityLabel={total}>
          {total.slice(0, at)}<Text style={s.amount}>{amount}</Text>{total.slice(at + amount.length)}
        </Text>
      </View>
      <Text style={s.note}>{note}</Text>
      <View style={[s.row, s.due]}>
        <Text style={s.dueLabel}>{t('paymentCare.due')}</Text>
        <Text style={s.dueAmount}>{due}</Text>
      </View>
    </>
  );
}

const ink = '#181919';
const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#101112' },
  full: { flex: 1 },
  content: { flexGrow: 1 },
  nav: { flexDirection: 'row', paddingHorizontal: 20, gap: 10, alignItems: 'center', justifyContent: 'space-between' },
  wordmark: { ...fonts.semibold(27, -1.95), color: '#FFF', textTransform: 'lowercase' },
  skip: { flexShrink: 1, flexDirection: 'row', gap: 8, alignItems: 'center', minHeight: 44 },
  label: { ...fonts.regular(17, -0.42), color: '#FFF', flexShrink: 1 },
  dim: { opacity: 0.6 },
  intro: { marginTop: 12, marginBottom: 17, paddingHorizontal: 20, gap: 9 },
  title: { ...fonts.display(36, -1.75), color: '#FFF' },
  smallTitle: { ...fonts.display(31, -1.45) },
  subtitle: { ...fonts.regular(17, -0.42), lineHeight: 23, minHeight: 45, color: '#D1D1D2', maxWidth: 318 },
  receipt: { marginHorizontal: 19, marginTop: -32, paddingHorizontal: 19, paddingTop: 18, paddingBottom: 14, borderRadius: 18, borderCurve: 'continuous', backgroundColor: '#FAF9F5', boxShadow: '0 6px 22px #0003' },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', columnGap: 8 },
  status: { ...fonts.medium(18, -0.4), color: ink, textAlign: 'center', paddingVertical: 22 },
  period: { ...fonts.medium(18, -0.42), color: ink },
  rate: { ...fonts.regular(16, -0.3), color: ink, marginLeft: 'auto', textAlign: 'right' },
  amount: { ...fonts.semibold(24, -0.9), color: ink },
  note: { ...fonts.regular(15, -0.35), lineHeight: 20, color: '#565957', marginTop: 9 },
  due: { borderTopWidth: 1, borderTopColor: '#242A2845', paddingTop: 12, marginTop: 14 },
  dueLabel: { ...fonts.semibold(13, 1.5), color: ink, textTransform: 'uppercase' },
  dueAmount: { ...fonts.medium(21, -0.75), marginLeft: 'auto', color: ink },
  other: { minHeight: 50, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  options: { gap: 12 },
  option: { minHeight: 79, padding: 16, borderRadius: 16, borderCurve: 'continuous', borderWidth: 1, borderColor: '#FFFFFF36', flexDirection: 'row', alignItems: 'center', gap: 10 },
  checked: { backgroundColor: '#203F39', borderColor: mint },
  name: { ...fonts.semibold(19, -0.6), color: '#FFF' },
  detail: { ...fonts.regular(15, -0.25), marginTop: 4, color: '#C6C8C9' },
  footer: { flexGrow: 1, justifyContent: 'flex-end', paddingHorizontal: 20, paddingTop: 10 },
  terms: { ...fonts.regular(15, -0.2), lineHeight: 20, color: '#D3D5D4', textAlign: 'center', marginBottom: 14 },
  notice: { ...fonts.medium(17, -0.3), color: mint, marginBottom: 12, textAlign: 'center' },
  legal: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', columnGap: 24, marginTop: 4 },
  link: { minHeight: 44, minWidth: 44, alignItems: 'center', justifyContent: 'center' },
  legalText: { ...fonts.regular(15, -0.25), color: '#CDCED0', textAlign: 'center' },
});
const link = ({ pressed }: { pressed: boolean }) => [s.link, dim({ pressed })];
