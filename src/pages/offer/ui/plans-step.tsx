import Cancel01Icon from '@hugeicons/core-free-icons/Cancel01Icon';
import SecurityCheckIcon from '@hugeicons/core-free-icons/SecurityCheckIcon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { PaywallPeriod, Plan } from '@/entities/purchase';
import { classicAccents as accents, classicFonts as fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { useColorScheme } from '@/shared/lib/theme';
import { Raised, RaisedScheme } from '@/shared/ui/raised';
import { ReplayMask } from '@/shared/ui/replay-mask';
import { LegalLinks } from '@/shared/ui/subscription-terms';

import { describeCta, describePlan, freeDaysOf, splitHighlight, type ChargeStop } from '../model/plans';
import { ChargeRail } from './charge-rail';
import { PlanCard } from './plan-card';
import { PlansTable } from './plans-table';
import { PlansThemeContext, plansThemeFor } from './plans-theme';

const GUTTER = 22;

export type PlansStepRow = {
  kind: PaywallPeriod;
  /** Null until the store answers, and null for good when the store answered
   * without it (then `missing`). */
  plan: Plan | null;
  /** The store answered and has no such plan. */
  missing: boolean;
};

/** Over the plans: what the plan is for, in her own answers. */
export type PlansHead = {
  /** "Anna, your plan is ready", or "Day 1 done, Anna." after the first
   * session. Null on the comeback view. */
  eyebrow: string | null;
  /** Her goal from the onboarding, in the words she picked it in. */
  title: string;
  /** Where it hurts, this morning's first steps, how long: her own answers,
   * kept out of any recording (`ReplayMask`). */
  chips: readonly string[];
  /** The v3 page's: where the paywall opened, which it dresses by (the classic step ignores it). */
  placement?: 'onboarding' | 'after_day1' | 'locked' | 'comeback' | 'week';
  /** The v3 page's: the line under its headline (the classic step ignores it). */
  sub?: string | null;
};

export type PlansStepProps = {
  head: PlansHead;
  /** Every plan, in the lineup's order: the first is chosen on open. */
  rows: readonly PlansStepRow[];
  selected: PaywallPeriod;
  onSelect: (kind: PaywallPeriod) => void;
  /** The pill on the first card: the comeback view's alone. */
  leadBadge: string | null;
  /** The chosen plan's charges with their dates, when it has an intro. */
  stops: readonly ChargeStop[] | null;
  /** Over the button: what the store's sheet shows next (`sheetLine`). */
  confirm: string | null;
  /** A plan to bring into view: the one "What stopped you?" pointed back to.
   * `at` makes the same plan a new request. */
  reveal?: { kind: PaywallPeriod; at: number } | null;
  busy: boolean;
  onBuy: () => void;
  /** What the store said last, over the button. */
  notice: string | null;
  onRestore: () => void;
  /** Apple's offer-code sheet, where there is one. */
  onRedeemCode?: () => void;
  /** "Not now", and the close at the top: on to Home's free first run
   * (`skipPaywall`). Left out over Home (`PaywallWall`), where there is no
   * way past: then neither is drawn. */
  onSkip?: () => void;
  /** What the store has told the page; the v3 step draws each state (the classic step ignores it). */
  storeState?: 'loading' | 'ready' | 'unreachable' | 'empty';
  /** Laid over everything: "What stopped you?", the exit gift. */
  children?: ReactNode;
};

/**
 * The paywall in the classic (1.0.x) look over the v2 lineup: her goal as the
 * title with her answers as chips, "7 days free. Then you decide." while the
 * chosen plan starts free, every plan stacked as a raised card with the chosen
 * one's charges and their dates inside it, and the violet raised button with
 * the line that says what Apple's sheet shows next over it. The dock stands on
 * a solid ground, so that line can never sit over a card.
 */
export function PlansStep({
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
  children,
}: PlansStepProps) {
  const scheme = useColorScheme();
  const t = useT();
  const theme = plansThemeFor(scheme);
  const { PLUS, SHEET } = theme;
  const insets = useSafeAreaInsets();

  const lead = rows[0];
  const chosen = rows.find((row) => row.kind === selected) ?? lead;
  const cta = describeCta(chosen.kind, chosen.plan, t, Platform.OS === 'android');
  const monthly = rows.find((row) => row.kind === 'monthly')?.plan ?? null;
  const freeDays = freeDaysOf(chosen.kind, chosen.plan);
  const headline = freeDays != null ? splitHighlight(t('offer.plans.headlineTrial', { count: freeDays })) : null;

  const [dockHeight, setDockHeight] = useState(200);

  // Where each card sits in the scroll, so a plan pointed back to by "What
  // stopped you?" can be brought into view rather than left below the fold.
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const plansTop = useRef(0);
  const cardTops = useRef<Partial<Record<PaywallPeriod, number>>>({});
  useEffect(() => {
    if (reveal == null) return;
    const y = cardTops.current[reveal.kind];
    if (y == null) return;
    scroll.current?.scrollTo({ y: Math.max(0, plansTop.current + y - 120), animated: true });
  }, [reveal]);

  return (
    <PlansThemeContext.Provider value={theme}>
      <View style={[styles.full, { backgroundColor: SHEET.surface }]}>
        <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
        <RaisedScheme scheme={theme.scheme}>
          <ScrollView
            ref={scroll}
            style={styles.full}
            contentContainerStyle={[styles.content, { paddingTop: insets.top + 12, paddingBottom: dockHeight + 16 }]}
            showsVerticalScrollIndicator={false}>
            {onSkip != null && (
              <View style={styles.topRow}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('common.close')}
                  hitSlop={12}
                  onPress={() => {
                    void Haptics.selectionAsync();
                    onSkip();
                  }}
                  style={({ pressed }) => [styles.close, { backgroundColor: SHEET.card }, pressed && { opacity: 0.6 }]}>
                  <HugeiconsIcon icon={Cancel01Icon} size={16} color={SHEET.label} strokeWidth={2.4} />
                </Pressable>
              </View>
            )}

            <View style={styles.head}>
              {head.eyebrow != null && (
                <Text style={[styles.eyebrow, { color: PLUS.lit }]} maxFontSizeMultiplier={1.3}>
                  {head.eyebrow}
                </Text>
              )}
              <Text
                accessibilityRole="header"
                numberOfLines={2}
                adjustsFontSizeToFit
                minimumFontScale={0.75}
                style={[styles.title, { color: SHEET.ink }]}
                maxFontSizeMultiplier={1.25}>
                {head.title}
              </Text>
              {head.chips.length > 0 && (
                <ReplayMask style={styles.chips}>
                  {head.chips.map((chip) => (
                    <View key={chip} style={[styles.chip, { backgroundColor: SHEET.card, borderColor: accents[theme.scheme].orange.fill }]}>
                      <Text style={[styles.chipText, { color: SHEET.ink }]} numberOfLines={1} maxFontSizeMultiplier={1.3}>
                        {chip}
                      </Text>
                    </View>
                  ))}
                </ReplayMask>
              )}
              {headline != null && (
                <Text style={[styles.headline, { color: SHEET.ink }]} numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.75} maxFontSizeMultiplier={1.25}>
                  {headline.map((run, i) =>
                    run.lit ? (
                      <Text key={i} style={{ color: PLUS.lit }}>
                        {run.text}
                      </Text>
                    ) : (
                      run.text
                    ),
                  )}
                </Text>
              )}
            </View>

            <View
              accessibilityRole="radiogroup"
              style={styles.plans}
              onLayout={(event) => {
                plansTop.current = event.nativeEvent.layout.y;
              }}>
              {rows.map((row) => {
                const copy = describePlan(row.kind, row.plan, t, monthly);
                return (
                  <View
                    key={row.kind}
                    onLayout={(event) => {
                      cardTops.current[row.kind] = event.nativeEvent.layout.y;
                    }}>
                    <PlanCard
                      copy={copy}
                      badge={row.kind === lead.kind && leadBadge != null ? leadBadge : copy.badge}
                      small={row.kind === 'lifetime'}
                      selected={selected === row.kind}
                      radio={rows.length > 1}
                      disabled={row.missing}
                      onPress={() => onSelect(row.kind)}>
                      {/* The chosen plan's first charges, day by day, in its own card. */}
                      {row.kind === chosen.kind && stops != null && <ChargeRail stops={stops} />}
                    </PlanCard>
                  </View>
                );
              })}
            </View>

            <PlansTable />

            {onRedeemCode != null && (
              <Pressable
                accessibilityRole="button"
                onPress={onRedeemCode}
                hitSlop={8}
                style={({ pressed }) => [styles.quiet, pressed && { opacity: 0.6 }]}>
                <Text style={[styles.quietText, { color: SHEET.label }]}>{t('offer.haveCode')}</Text>
              </Pressable>
            )}
          </ScrollView>

          <View
            onLayout={(event) => setDockHeight(Math.round(event.nativeEvent.layout.height))}
            style={[styles.dock, { backgroundColor: SHEET.surface, paddingBottom: Math.max(insets.bottom, 12) + 2 }]}>
            {notice != null && <Text style={[styles.notice, { color: SHEET.label }]}>{notice}</Text>}
            {notice == null && confirm != null && (
              <Text style={[styles.confirm, { color: SHEET.ink }]} maxFontSizeMultiplier={1.3}>
                {confirm}
              </Text>
            )}
            <Raised
              face={PLUS.accent}
              lip={PLUS.accentLip}
              depth={5}
              radius={30}
              haptic="medium"
              pressDelay={0}
              busy={busy}
              onPress={onBuy}
              accessibilityRole="button"
              accessibilityLabel={cta.label}
              style={styles.pillOuter}
              contentStyle={styles.pillFace}>
              {busy ? (
                <ActivityIndicator color={PLUS.onAccent} />
              ) : (
                <Text style={[styles.pillLabel, { color: PLUS.onAccent }]} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.3}>
                  {cta.label}
                </Text>
              )}
            </Raised>
            {onSkip != null && (
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  void Haptics.selectionAsync();
                  onSkip();
                }}
                disabled={busy}
                hitSlop={8}
                style={({ pressed }) => [styles.notNow, pressed && { opacity: 0.6 }]}>
                <Text style={[styles.notNowText, { color: SHEET.ink }]} maxFontSizeMultiplier={1.3}>
                  {t('offer.plans.skip')}
                </Text>
              </Pressable>
            )}
            {cta.terms != null && (
              <View style={styles.terms}>
                <HugeiconsIcon icon={SecurityCheckIcon} size={14} color={SHEET.caption} strokeWidth={2} />
                <Text style={[styles.termsText, { color: SHEET.label }]} maxFontSizeMultiplier={1.3}>
                  {cta.terms}
                </Text>
              </View>
            )}
            <LegalLinks onRestore={onRestore} disabled={busy} scheme={theme.scheme} />
          </View>
        </RaisedScheme>

        {children}
      </View>
    </PlansThemeContext.Provider>
  );
}

const styles = StyleSheet.create({
  full: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: GUTTER, gap: 14 },
  topRow: { flexDirection: 'row', justifyContent: 'flex-end', minHeight: 32 },
  close: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  head: { gap: 12, alignItems: 'center' },
  eyebrow: { ...fonts.heavy(15, -0.1), textAlign: 'center' },
  title: { ...fonts.heavy(30, -0.9), lineHeight: 34, textAlign: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
  chip: { height: 32, paddingHorizontal: 12, borderRadius: 16, borderWidth: 1.5, borderCurve: 'continuous', justifyContent: 'center' },
  chipText: fonts.semibold(14),
  headline: { ...fonts.heavy(24, -0.6), lineHeight: 28, textAlign: 'center', marginTop: 2 },
  plans: { gap: 12 },
  quiet: { alignSelf: 'center', paddingVertical: 4 },
  quietText: fonts.semibold(15),
  dock: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: 14,
    paddingHorizontal: GUTTER,
    gap: 8,
    alignItems: 'center',
  },
  notice: { ...fonts.medium(13), lineHeight: 17, textAlign: 'center' },
  confirm: { ...fonts.bold(15, -0.2), lineHeight: 20, textAlign: 'center', paddingHorizontal: 8 },
  pillOuter: { alignSelf: 'stretch' },
  pillFace: { height: 58, paddingHorizontal: 28, alignItems: 'center', justifyContent: 'center' },
  pillLabel: fonts.heavy(19, -0.2),
  notNow: { alignSelf: 'center', paddingVertical: 4, paddingHorizontal: 16 },
  notNowText: fonts.semibold(16),
  terms: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, paddingHorizontal: 8 },
  termsText: { flexShrink: 1, ...fonts.medium(12), lineHeight: 16, textAlign: 'center' },
});
