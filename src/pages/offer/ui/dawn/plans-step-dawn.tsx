import ArrowDown01Icon from '@hugeicons/core-free-icons/ArrowDown01Icon';
import ArrowLeft02Icon from '@hugeicons/core-free-icons/ArrowLeft02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { AccessibilityInfo, Modal, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { RenewalAlert } from '@/features/renewal-alert';
import { colors, fonts } from '@/shared/config';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { useColorScheme, useTokens } from '@/shared/lib/theme';
import { Action } from '@/shared/ui/dawn';
import { MascotStill, premiumRig } from '@/shared/ui/mascot';
import { REPLAY_MASK } from '@/shared/ui/replay-mask';
import { SheetScreen } from '@/shared/ui/sheet';

import { cardV3 } from '../../model/card-v3';
import { splitHighlight } from '../../model/plans';
import { STORE_PATIENCE_MS } from '../../model/store-state';
import type { PlansStepProps } from '../plans-step';
import { cancelSheetDawn } from './cancel-question-dawn';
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
  const { colors: hex } = useTokens();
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
  const [otherPlans, setOtherPlans] = useState(false);
  const available = rows.filter((row) => !row.missing && row.plan != null);
  const hasChoice = state === 'ready' && available.length > 1;
  useEffect(() => {
    if (reveal != null) scroll.current?.scrollTo({ y: 0, animated: !reduceMotion });
  }, [reveal, reduceMotion]);

  useEffect(() => {
    if (notice != null) AccessibilityInfo.announceForAccessibility(notice);
  }, [notice]);

  const lastBuy = useRef(-Infinity);
  const purchase = () => {
    const now = performance.now();
    if (locked || otherPlans || !preview || now - lastBuy.current < 500) return;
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
      <View
        pointerEvents="none"
        style={[styles.wash, { experimental_backgroundImage: `linear-gradient(170deg, ${hex.accentSoft}, ${hex.bg})` }]}
      />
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
        <View style={[styles.content, { paddingHorizontal: gutter }]}>
          {state !== 'ready' ? (
            <FallbackDawn state={state} />
          ) : (
            <>
              <View style={styles.hero}>
                <Text accessibilityRole="header" style={[styles.title, compact && styles.compactTitle]} maxFontSizeMultiplier={1.5}>
                  {splitHighlight(title).map((run, i) => run.lit ? (
                    <Text key={i} style={styles.lit}>{run.text.replace(/^(\d+) /, '$1\u00a0')}</Text>
                  ) : run.text)}
                </Text>
                {!stacked && <MascotStill rig={premiumRig} size={compact ? 76 : 84} surface={hex.accentSoft} />}
              </View>
              {preview && <TimelineDawn steps={preview.steps} />}
              <View>
                {plan && (
                  <PlanRowDawn
                    hero
                    card={cardV3(selected, plan, null, t)}
                    badge={selected === 'annual' ? leadBadge : null}
                    selected
                    state="ready"
                    stacked={stacked}
                    disabled={locked || !hasChoice}
                    onPress={() => setOtherPlans(true)}
                  />
                )}
                {hasChoice && (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ expanded: otherPlans, disabled: locked }}
                    disabled={locked}
                    onPress={() => setOtherPlans(true)}
                    style={({ pressed }) => [styles.other, (pressed || locked) && styles.dim]}>
                    <Text style={styles.otherLabel}>{t('paymentCare.otherPlans')}</Text>
                    <HugeiconsIcon icon={ArrowDown01Icon} color={colors.text2} size={18} strokeWidth={2} />
                  </Pressable>
                )}
                {preview?.trial && preview.reminderDay && (
                  <ReminderDawn day={preview.reminderDay} reminder={reminder} busy={busy} />
                )}
              </View>
              {preview && selected !== 'lifetime' && (
                <View style={styles.terms}><TermsDawn trial={preview.trial} /></View>
              )}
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
      {otherPlans && hasChoice && (
        <Modal transparent animationType={reduceMotion ? 'none' : 'fade'} onRequestClose={() => setOtherPlans(false)}>
          <View style={styles.overlay}>
            <Pressable style={StyleSheet.absoluteFill} accessible={false} onPress={() => setOtherPlans(false)} />
            <View style={[styles.sheet, { height: Math.min(height - insets.top, 96 + insets.bottom + available.length * (stacked ? 155 : 92)) }]} accessibilityViewIsModal>
              <SheetScreen title={t('paymentCare.otherPlans')} onClose={() => setOtherPlans(false)}>
                <View accessibilityRole="radiogroup" accessibilityLabel={t('dawnOffer.plans.title')} style={styles.plans}>
                  {available.map((row) => (
                    <PlanRowDawn
                      key={row.kind}
                      card={cardV3(row.kind, row.plan, null, t)}
                      badge={row.kind === 'annual' ? leadBadge : null}
                      selected={selected === row.kind}
                      state="ready"
                      stacked={stacked}
                      disabled={locked}
                      onPress={() => {
                        setOtherPlans(false);
                        if (selected !== row.kind) {
                          onSelect(row.kind);
                          scroll.current?.scrollTo({ y: 0, animated: !reduceMotion });
                        }
                      }}
                    />
                  ))}
                </View>
              </SheetScreen>
            </View>
          </View>
        </Modal>
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  full: { flex: 1 },
  wash: { position: 'absolute', top: 0, left: 0, right: 0, height: '58%' },
  navbar: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  back: { width: 44, height: 44, marginLeft: -10, justifyContent: 'center', alignItems: 'center' },
  dots: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.text3 },
  current: { width: 22, backgroundColor: colors.accent },
  skip: { minHeight: 44, paddingHorizontal: 14, paddingVertical: 8, maxWidth: '100%', alignSelf: 'flex-end', justifyContent: 'center', borderRadius: 22, backgroundColor: colors.surface },
  skipText: { ...dawnType.bodyStrong, color: colors.text, textAlign: 'center' },
  scroll: { flexGrow: 1 },
  content: { flexGrow: 1, paddingTop: 4, paddingBottom: 16, gap: 8 },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { ...fonts.bold(36, -1.1), lineHeight: 41, color: colors.text, flex: 1 },
  compactTitle: { ...dawnType.title },
  lit: { color: colors.accent },
  other: { flexDirection: 'row', gap: 5, alignItems: 'center', justifyContent: 'center', minHeight: 44 },
  otherLabel: { ...dawnType.bodyStrong, color: colors.text2 },
  terms: { paddingTop: 8 },
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: cancelSheetDawn.scrim },
  sheet: { borderTopLeftRadius: 30, borderTopRightRadius: 30, borderCurve: 'continuous', overflow: 'hidden' },
  plans: { gap: 10 },
  dim: { opacity: 0.55 },
  bar: { paddingTop: 10, backgroundColor: colors.bg, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.separator },
  line: { ...dawnType.body, color: colors.text, textAlign: 'center', marginBottom: 10 },
  amount: { ...dawnType.amount, color: colors.text },
  secondary: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { ...dawnType.bodyStrong, textAlign: 'center', color: colors.accent },
});
