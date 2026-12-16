import * as Haptics from 'expo-haptics';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { AccessibilityInfo, ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { Easing, FadeIn, FadeInDown, ReduceMotion, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useRemindersReachable } from '@/entities/notifications';
import type { PaywallPeriod } from '@/entities/purchase';
import { TRIAL_REMINDER_DAYS } from '@/features/home-offer';
import { useT } from '@/shared/lib/i18n';
import { giftRig, noInternetRig, premiumRig, thinkingRig, thumbsUpRig } from '@/shared/ui/mascot';

import { cardV3 } from '../../model/card-v3';
import { chargeTimeline, freeDaysOf, offerOn } from '../../model/plans';
import { railHeightV3, railStopsV3 } from '../../model/rail-v3';
import { STORE_PATIENCE_MS } from '../../model/store-state';
import type { PlansStepProps } from '../plans-step';
import { BelowFoldV3 } from './below-fold-v3';
import { ChargeRailV3 } from './charge-rail-v3';
import { LegalLinksV3 } from './legal-links-v3';
import { PW_LARGE_TEXT, pw, pwFade, pwScale, pwSize, pwType } from './look-v3';
import { PaywallButtonV3 } from './paywall-button-v3';
import { PaywallHeadV3 } from './paywall-head-v3';
import { PlanCardV3 } from './plan-card-v3';

/**
 * The paywall in the v3 look (spec E), for somebody in the v3 onboarding arm.
 * `Paywall` in `offer-page.tsx` keeps every rule and hands this the same rows
 * the classic step gets: the lineup, the store's prices, buying, restoring,
 * "Not now", "What stopped you?". This is only the view.
 *
 * Everything that decides the purchase is above the fold at 390 x 844: the
 * offer, the three dated stops, all three plans with the amount billed, the
 * line that says what the store's sheet is about to show, the button, Restore,
 * Terms, Privacy and "Not now". The head, the rail, the plans and what follows
 * scroll; "Not now" and the bottom bar do not, and the bar's height is
 * measured so nothing can be left under it.
 *
 * It draws with no rows at all (an empty store answer), and every state the
 * store can be in has its own look (`storeState`).
 */
export function PlansStepV3({
  head,
  rows,
  selected,
  onSelect,
  leadBadge,
  stops,
  confirm,
  reveal = null,
  busy,
  onBuy,
  notice,
  onRestore,
  onRedeemCode,
  onSkip,
  storeState = 'ready',
  children,
}: PlansStepProps) {
  const t = useT();
  const insets = useSafeAreaInsets();
  const { height, fontScale } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const android = Platform.OS === 'android';
  const compact = height < pwSize.smallHeight;
  const large = fontScale > PW_LARGE_TEXT;
  const margin = compact ? 16 : 24;

  // After six seconds without an answer the page looks as if it could not be reached.
  const [late, setLate] = useState(false);
  useEffect(() => {
    if (storeState !== 'loading') {
      setLate(false);
      return undefined;
    }
    const timer = setTimeout(() => setLate(true), STORE_PATIENCE_MS);
    return () => clearTimeout(timer);
  }, [storeState]);
  const state = storeState === 'loading' && late ? 'unreachable' : storeState;
  const stateless = state === 'unreachable' || state === 'empty';

  const chosen = rows.find((row) => row.kind === selected) ?? rows[0];
  const monthly = rows.find((row) => row.kind === 'monthly')?.plan ?? null;
  const free = chosen != null && chosen.plan != null && offerOn(chosen.kind, chosen.plan)?.kind === 'free-trial';
  const trialDays = chosen == null ? null : freeDaysOf(chosen.kind, chosen.plan);
  const now = Date.now();
  const reminds = useRemindersReachable();

  // The rail: the chosen plan's dates, in a card as tall as the longest rail any plan on the page has.
  const railOf = (kind: PaywallPeriod, plan: (typeof rows)[number]['plan']) =>
    railStopsV3(kind, plan, kind === chosen?.kind ? stops : chargeTimeline(kind, plan, now, TRIAL_REMINDER_DAYS, t, reminds), now, t, reminds);
  const railStops = state === 'ready' && chosen != null ? railOf(chosen.kind, chosen.plan) : [];
  const railLength = state === 'ready' ? Math.max(1, ...rows.map((row) => railOf(row.kind, row.plan).length)) : 3;
  const growRail = useRef(true);
  useEffect(() => {
    if (state === 'ready') growRail.current = false;
  }, [state]);

  const title =
    state === 'unreachable'
      ? t(android ? 'offer3.state.unreachableTitleAndroid' : 'offer3.state.unreachableTitle')
      : state === 'empty'
        ? t('offer3.state.noPlansTitle')
        : head.placement === 'onboarding' || head.placement == null
          ? trialDays != null
            ? t('offer3.title.trial', { count: trialDays })
            : t('offer3.title.plain')
          : head.title;
  const sub = state === 'unreachable' ? t('offer3.state.unreachableBody') : state === 'empty' ? t('offer3.state.noPlansBody') : compact ? null : (head.sub ?? null);
  const rig = state === 'unreachable' ? noInternetRig : state === 'empty' ? thinkingRig : head.placement === 'locked' || head.placement === 'week' ? premiumRig : head.placement === 'after_day1' ? thumbsUpRig : giftRig;
  const reachesLeft = rig === thumbsUpRig || rig === premiumRig;

  // Where each card sits in the scroll: "What stopped you?" can point back to a plan, and a longer language can push the chosen one under the bar.
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const plansTop = useRef(0);
  const cards = useRef<Partial<Record<PaywallPeriod, { y: number; h: number }>>>({});
  const [barHeight, setBarHeight] = useState<number | null>(null);
  const [laid, setLaid] = useState(0);
  useEffect(() => {
    if (reveal == null) return;
    const card = cards.current[reveal.kind];
    if (card == null) return;
    scroll.current?.scrollTo({ y: Math.max(0, plansTop.current + card.y - 24), animated: true });
  }, [reveal]);
  const opened = useRef(false);
  useEffect(() => {
    if (opened.current || state !== 'ready' || barHeight == null || chosen == null) return;
    const card = cards.current[chosen.kind];
    if (card == null) return;
    opened.current = true;
    const hidden = plansTop.current + card.y + card.h - (height - barHeight);
    if (hidden > -8) scroll.current?.scrollTo({ y: hidden + 16, animated: false });
  }, [state, barHeight, chosen, height, laid]);

  useEffect(() => {
    if (notice != null) AccessibilityInfo.announceForAccessibility(notice);
  }, [notice]);

  const rise = (index: number) =>
    reduceMotion ? FadeIn.duration(150) : FadeInDown.duration(320).delay(60 * index).easing(Easing.bezier(0.2, 0.8, 0.2, 1)).withInitialValues({ opacity: 0, transform: [{ translateY: 16 }] });

  const label = busy
    ? t('offer3.cta.busy')
    : stateless
      ? t('offer3.state.retry')
      : chosen?.kind === 'lifetime'
        ? t('offer3.cta.once')
        : free
          ? t('offer3.cta.trial')
          : t('offer3.cta.plan');
  const line = notice ?? (stateless || state === 'loading' ? null : confirm);

  const skip =
    onSkip == null
      ? null
      : () => {
          void Haptics.selectionAsync();
          onSkip();
        };

  const headTop = insets.top + (compact ? 22 : 19);
  const bandOverhang = compact ? 40 : 18;
  const headMinHeight = insets.top + (compact ? 130 : 185) - (compact ? 0 : 0);
  const barBottom = Math.max(insets.bottom - 8, compact ? 4 : 12);

  return (
    <View style={styles.full}>
      <StatusBar style="dark" />
      <ScrollView
        ref={scroll}
        style={styles.full}
        contentContainerStyle={{ paddingBottom: (barHeight ?? 211) + 16 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        <PaywallHeadV3
          eyebrow={head.eyebrow}
          headline={title}
          sub={sub}
          rig={rig}
          mascotRight={reachesLeft ? 14 : compact ? 10 : 20}
          top={headTop}
          overhang={bandOverhang}
          minHeight={headMinHeight}
          margin={margin}
          showMascot={!large}
          reduceMotion={reduceMotion}
        />

        <View style={[styles.body, { paddingHorizontal: margin }]}>
          {!stateless && (
            <Animated.View entering={rise(0)}>
              <ChargeRailV3 stops={railStops} height={railHeightV3(railLength)} grow={growRail.current} />
            </Animated.View>
          )}

          <View
            accessibilityRole="radiogroup"
            style={[styles.plans, stateless && styles.plansAlone]}
            onLayout={(event) => {
              plansTop.current = event.nativeEvent.layout.y;
            }}>
            {rows.map((row, i) => (
              <Animated.View
                key={row.kind}
                entering={rise(i + 1)}
                onLayout={(event) => {
                  cards.current[row.kind] = { y: event.nativeEvent.layout.y, h: event.nativeEvent.layout.height };
                  setLaid((n) => n + 1);
                }}>
                <PlanCardV3
                  card={cardV3(row.kind, state === 'ready' && !row.missing ? row.plan : null, monthly, t)}
                  badge={i === 0 ? leadBadge : null}
                  selected={selected === row.kind}
                  state={state === 'empty' || row.missing ? 'missing' : state !== 'ready' || row.plan == null ? 'loading' : 'ready'}
                  stacked={large}
                  onPress={() => onSelect(row.kind)}
                />
              </Animated.View>
            ))}
          </View>

          {!stateless && <BelowFoldV3 plans={rows} onRedeemCode={onRedeemCode} />}
        </View>
      </ScrollView>

      {skip != null && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('offer3.notNow')}
          accessibilityState={{ disabled: busy }}
          disabled={busy}
          hitSlop={4}
          onPress={skip}
          style={[styles.notNow, { top: insets.top + (compact ? 4 : 9), right: margin }, busy && styles.notNowBusy]}>
          <Text style={styles.notNowText} maxFontSizeMultiplier={pwScale.bar}>
            {t('offer3.notNow')}
          </Text>
        </Pressable>
      )}

      <View
        onLayout={(event) => setBarHeight(event.nativeEvent.layout.height)}
        style={[styles.bar, { paddingHorizontal: margin, paddingBottom: barBottom }]}>
        <View pointerEvents="none" style={styles.fade} />
        {state === 'loading' && notice == null ? (
          <View style={styles.line}>
            <ActivityIndicator size={16} color={pw.inkSoft} />
            <Text style={[styles.lineText, styles.lineSoft]} maxFontSizeMultiplier={pwScale.bar}>
              {t('offer3.state.loading')}
            </Text>
          </View>
        ) : (
          line != null && (
            <View style={styles.line}>
              <Text accessibilityLiveRegion="polite" style={styles.lineText} maxFontSizeMultiplier={pwScale.bar}>
                {line}
              </Text>
            </View>
          )
        )}
        <PaywallButtonV3 label={label} busy={busy} disabled={state === 'loading'} retry={stateless} onPress={onBuy} />
        <LegalLinksV3 onRestore={onRestore} disabled={busy} />
      </View>

      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  full: { flex: 1, backgroundColor: pw.page },
  body: { gap: 10 },
  plans: { gap: 8 },
  plansAlone: { marginTop: 14 },
  notNow: {
    position: 'absolute',
    height: pwSize.pill,
    paddingHorizontal: 16,
    borderRadius: pwSize.pill / 2,
    backgroundColor: pw.glass,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notNowBusy: { opacity: 0.5 },
  notNowText: { ...pwType.pill, color: pw.ink },
  bar: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 14, backgroundColor: pw.page },
  fade: { position: 'absolute', left: 0, right: 0, top: -12, height: 12, experimental_backgroundImage: pwFade },
  line: { minHeight: 69, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'center', gap: 8, marginBottom: 10 },
  lineText: { ...pwType.fine, color: pw.ink, textAlign: 'center', flexShrink: 1 },
  lineSoft: { color: pw.inkSoft },
});
