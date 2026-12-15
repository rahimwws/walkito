import ArrowLeft02Icon from '@hugeicons/core-free-icons/ArrowLeft02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { AccessibilityInfo, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { PaywallPeriod } from '@/entities/purchase';
import type { RenewalAlert } from '@/features/renewal-alert';
import { colors } from '@/shared/config';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { useColorScheme } from '@/shared/lib/theme';
import { Action } from '@/shared/ui/dawn';
import { REPLAY_MASK } from '@/shared/ui/replay-mask';

import { cardV3 } from '../../model/card-v3';
import { splitHighlight } from '../../model/plans';
import { STORE_PATIENCE_MS } from '../../model/store-state';
import type { PlansStepProps } from '../plans-step';
import { FallbackDawn } from './fallback-dawn';
import { BAR_SCALE, GUTTER, GUTTER_COMPACT, dawnType } from './look';
import { paymentPreview } from './payment-preview';
import { PlanRowDawn } from './plan-row-dawn';
import { ReminderDawn } from './reminder-dawn';
import { LegalRowDawn, TermsDawn } from './terms-dawn';
import { TimelineDawn } from './timeline-dawn';

export type PlansStepDawnProps = PlansStepProps & {
  onRetry: () => void;
  onBack: () => void;
  reminder: RenewalAlert;
};

export function PlansStepDawn({
  rows,
  selected,
  onSelect,
  leadBadge,
  stops,
  reveal,
  busy,
  onBuy,
  onRetry,
  notice,
  confirm,
  onRestore,
  onRedeemCode,
  onBack,
  onSkip,
  reminder,
  storeState = 'ready',
  children,
}: PlansStepDawnProps) {
  const t = useT();
  const language = useLanguage();
  const scheme = useColorScheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const { width, height, fontScale } = useWindowDimensions();
  const compact = height < 740;
  const gutter = compact ? GUTTER_COMPACT : GUTTER;
  const stacked = width < 360 || fontScale > 1.2;
  const inlineBar = height < 620 || fontScale > 1.25 || (notice?.length ?? 0) > 160;

  const [late, setLate] = useState(false);
  useEffect(() => {
    if (storeState !== 'loading') {
      setLate(false);
      return;
    }
    const timer = setTimeout(() => setLate(true), STORE_PATIENCE_MS);
    return () => clearTimeout(timer);
  }, [storeState]);
  const state = storeState === 'loading' && late ? 'unreachable'
    : storeState === 'ready' && !rows.some((row) => !row.missing && row.plan != null) ? 'empty'
    : storeState;
  const plan = state === 'ready' ? rows.find((row) => row.kind === selected && !row.missing)?.plan : null;
  const preview = plan ? paymentPreview(selected, plan, stops, reminder, language, t) : null;
  const locked = busy || reminder.busy;
  const title = preview?.title ?? t('dawnOffer.plans.title');

  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const groupTop = useRef(0);
  const cards = useRef<Partial<Record<PaywallPeriod, number>>>({});
  useEffect(() => {
    if (reveal == null) return;
    const y = cards.current[reveal.kind];
    if (y != null) scroll.current?.scrollTo({ y: Math.max(0, groupTop.current + y - 24), animated: !reduceMotion });
  }, [reveal, reduceMotion]);

  useEffect(() => {
    if (notice != null) AccessibilityInfo.announceForAccessibility(notice);
  }, [notice]);

  const lastBuy = useRef(-Infinity);
  const purchase = () => {
    const now = performance.now();
    if (locked || !preview || now - lastBuy.current < 500) return;
    lastBuy.current = now;
    onBuy();
  };

  const line = notice ?? (preview ? confirm : null);
  const amount = notice == null ? preview?.amount : null;
  const at = amount && line ? line.indexOf(amount) : -1;
  const bar = (
    <View style={[styles.bar, { paddingHorizontal: gutter, paddingBottom: Math.max(insets.bottom, 12) }]}>
      {line != null && (
        <View {...REPLAY_MASK}>
          <Text style={styles.line} accessibilityLabel={line} accessibilityLiveRegion="polite" maxFontSizeMultiplier={BAR_SCALE}>
            {at < 0 || !amount ? line : (
              <>
                {line.slice(0, at)}
                <Text style={styles.amount}>{amount}</Text>
                {line.slice(at + amount.length)}
              </>
            )}
          </Text>
        </View>
      )}
      {state === 'ready' ? (
        <Action
          label={busy ? t('offer3.cta.busy') : preview?.label ?? t('dawnOffer.plans.title')}
          disabled={locked || !preview}
          onPress={purchase}
        />
      ) : (
        <>
          <Action
            label={t(onSkip ? 'dawnOffer.fallback.free' : 'common.back')}
            onPress={onSkip ?? onBack}
            disabled={busy}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: busy || state === 'loading', busy }}
            disabled={busy || state === 'loading'}
            onPress={onRetry}
            style={({ pressed }) => [styles.secondary, (pressed || busy || state === 'loading') && styles.dim]}>
            <Text style={styles.secondaryText} maxFontSizeMultiplier={BAR_SCALE}>
              {t(busy ? 'dawnOffer.cta.checking' : 'offer3.state.retry')}
            </Text>
          </Pressable>
        </>
      )}
      <LegalRowDawn onRestore={onRestore} busy={locked} />
    </View>
  );

  return (
    <View style={styles.full}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <View style={[styles.navbar, { paddingTop: insets.top + 4, paddingHorizontal: gutter }]}>
        <View style={styles.full}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('common.back')}
            accessibilityState={{ disabled: busy }}
            disabled={busy}
            onPress={onBack}
            style={({ pressed }) => [styles.back, (busy || pressed) && styles.dim]}>
            <HugeiconsIcon icon={ArrowLeft02Icon} size={24} color={colors.text} strokeWidth={2} />
          </Pressable>
        </View>
        <View style={styles.dots} accessible accessibilityLabel={t('paymentCare.page')}>
          <View style={styles.dot} />
          <View style={[styles.dot, styles.current]} />
        </View>
        <View style={styles.full}>
          {onSkip && (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: busy }}
              disabled={busy}
              onPress={onSkip}
              style={({ pressed }) => [styles.skip, (busy || pressed) && styles.dim]}>
              <Text style={styles.skipText} maxFontSizeMultiplier={BAR_SCALE}>{t('offer3.notNow')}</Text>
            </Pressable>
          )}
        </View>
      </View>
      <ScrollView ref={scroll} style={styles.full} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={[styles.content, { paddingHorizontal: gutter, gap: compact ? 12 : 16 }]}>
          {state !== 'ready' ? (
            <FallbackDawn state={state} />
          ) : (
            <>
              <Text accessibilityRole="header" style={[styles.title, compact && styles.compactTitle]} maxFontSizeMultiplier={1.5}>
                {splitHighlight(title).map((run, i) => run.lit ? <Text key={i} style={styles.lit}>{run.text}</Text> : run.text)}
              </Text>
              {preview && <TimelineDawn steps={preview.steps} />}
              <View
                accessibilityRole="radiogroup"
                accessibilityLabel={t('dawnOffer.plans.title')}
                style={styles.plans}
                onLayout={(event) => { groupTop.current = event.nativeEvent.layout.y; }}>
                {rows.map((row) => {
                  const available = !row.missing && row.plan != null;
                  return (
                    <View key={row.kind} onLayout={(event) => { cards.current[row.kind] = event.nativeEvent.layout.y; }}>
                      <PlanRowDawn
                        card={cardV3(row.kind, available ? row.plan : null, null, t)}
                        badge={available && row.kind === 'annual' ? leadBadge : null}
                        selected={selected === row.kind}
                        state={available ? 'ready' : 'missing'}
                        stacked={stacked}
                        disabled={locked}
                        onPress={() => onSelect(row.kind)}
                      />
                    </View>
                  );
                })}
              </View>
              {preview?.trial && preview.reminderDay && (
                <ReminderDawn day={preview.reminderDay} reminder={reminder} busy={busy} />
              )}
              {preview && selected !== 'lifetime' && <TermsDawn trial={preview.trial} />}
            </>
          )}
          {onRedeemCode && (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: locked }}
              disabled={locked}
              onPress={onRedeemCode}
              style={({ pressed }) => [styles.secondary, (pressed || locked) && styles.dim]}>
              <Text style={styles.secondaryText}>{t('offer.haveCode')}</Text>
            </Pressable>
          )}
        </View>
        {inlineBar && bar}
      </ScrollView>
      {!inlineBar && bar}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  full: { flex: 1 },
  navbar: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  back: { width: 44, height: 44, marginLeft: -10, justifyContent: 'center', alignItems: 'center' },
  dots: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.text3 },
  current: { width: 22, backgroundColor: colors.accent },
  skip: { minHeight: 44, paddingHorizontal: 14, paddingVertical: 8, maxWidth: '100%', alignSelf: 'flex-end', justifyContent: 'center', borderRadius: 22, backgroundColor: colors.surface2 },
  skipText: { ...dawnType.bodyStrong, color: colors.text, textAlign: 'center' },
  scroll: { flexGrow: 1 },
  content: { flexGrow: 1, paddingTop: 12, paddingBottom: 16 },
  title: { ...dawnType.title, color: colors.text },
  compactTitle: { ...dawnType.header },
  lit: { color: colors.accent },
  plans: { gap: 10 },
  dim: { opacity: 0.55 },
  bar: { paddingTop: 10, backgroundColor: colors.bg, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.separator },
  line: { ...dawnType.body, color: colors.text, textAlign: 'center', marginBottom: 10 },
  amount: { ...dawnType.amount, color: colors.text },
  secondary: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { ...dawnType.bodyStrong, textAlign: 'center', color: colors.accent },
});
