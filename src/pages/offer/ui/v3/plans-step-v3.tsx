import Cancel01Icon from '@hugeicons/core-free-icons/Cancel01Icon';
import SecurityCheckIcon from '@hugeicons/core-free-icons/SecurityCheckIcon';
import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, type ComponentRef } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { v3MaxScale, v3Palette, v3Pastels, v3Radius, v3Size, v3Space, v3Type } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { ReplayMask } from '@/shared/ui/replay-mask';
import { LegalLinks } from '@/shared/ui/subscription-terms';
import { V3Button } from '@/shared/ui/v3/button';
import { V3Body, V3Header, V3Screen } from '@/shared/ui/v3/screen';

import { describeCta, describePlan, freeDaysOf, splitHighlight, type CtaCopy } from '../../model/plans';
import type { PlansStepProps, PlansStepRow } from '../plans-step';
import { PLAN_ROWS } from '../plans-table';
import { ChargeRailV3 } from './charge-rail-v3';
import { PlanCardV3 } from './plan-card-v3';

const TICK = 22;

/**
 * The paywall in the v3 look, for somebody in the v3 onboarding arm: the
 * classic plans step's rows (`PlansStepProps`, unchanged) on the light page.
 * `Paywall` in `offer-page.tsx` keeps every rule: the lineup, the store's
 * prices, buying, restoring, "Not now", "What stopped you?".
 *
 * Everything App Review reads is here and in the classic keys' own words
 * (`offer.*`): every plan with the amount billed as its largest figure, the
 * chosen plan's charges with their dates, the line that says what the
 * store's sheet shows next over the button, and under it "Not now", the
 * renewal terms, Terms, Privacy and Restore. The actions stand under the
 * scrolling plans, never over them (`V3Body`'s `footer`).
 *
 * With no plan to show at all it still draws: the head, the button (which
 * asks the store again) and the way past.
 *
 * PROVISIONAL placeholder: the design spec fixes the final layout.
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
  children,
}: PlansStepProps) {
  const t = useT();

  const lead: PlansStepRow | undefined = rows[0];
  const chosen = rows.find((row) => row.kind === selected) ?? lead;
  const cta: CtaCopy =
    chosen == null ? { label: t('offer.continue'), terms: null } : describeCta(chosen.kind, chosen.plan, t, Platform.OS === 'android');
  const monthly = rows.find((row) => row.kind === 'monthly')?.plan ?? null;
  const freeDays = chosen == null ? null : freeDaysOf(chosen.kind, chosen.plan);
  const headline = freeDays != null ? splitHighlight(t('offer.plans.headlineTrial', { count: freeDays })) : null;

  // Where each card sits in the scroll, so a plan pointed back to by "What
  // stopped you?" can be brought into view rather than left below the fold.
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const plansTop = useRef(0);
  const cardTops = useRef<Partial<Record<PlansStepRow['kind'], number>>>({});
  useEffect(() => {
    if (reveal == null) return;
    const y = cardTops.current[reveal.kind];
    if (y == null) return;
    scroll.current?.scrollTo({ y: Math.max(0, plansTop.current + y - v3Space.xl), animated: true });
  }, [reveal]);

  const skip =
    onSkip == null
      ? null
      : () => {
          void Haptics.selectionAsync();
          onSkip();
        };

  return (
    <View style={styles.full}>
      <V3Screen
        header={
          skip == null ? undefined : (
            <V3Header
              backLabel={t('common.back')}
              trailing={
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('common.close')}
                  onPress={skip}
                  style={({ pressed }) => [styles.close, pressed && styles.pressed]}>
                  <HugeiconsIcon icon={Cancel01Icon} size={22} color={v3Palette.ink} strokeWidth={2} />
                </Pressable>
              }
            />
          )
        }>
        <V3Body
          scrollRef={scroll}
          footer={
            <>
              {notice != null ? (
                <Text style={styles.notice} maxFontSizeMultiplier={v3MaxScale.button}>
                  {notice}
                </Text>
              ) : (
                confirm != null && (
                  <Text style={styles.confirm} maxFontSizeMultiplier={v3MaxScale.button}>
                    {confirm}
                  </Text>
                )
              )}
              <V3Button label={cta.label} onPress={onBuy} loading={busy} />
              {skip != null && <V3Button variant="ghost" size="small" haptic="none" label={t('offer.plans.skip')} onPress={skip} disabled={busy} />}
              {cta.terms != null && (
                <View style={styles.terms}>
                  <HugeiconsIcon icon={SecurityCheckIcon} size={16} color={v3Palette.inkMuted} strokeWidth={2} />
                  <Text style={styles.termsText} maxFontSizeMultiplier={v3MaxScale.button}>
                    {cta.terms}
                  </Text>
                </View>
              )}
              <LegalLinks onRestore={onRestore} disabled={busy} scheme="light" maxFontSizeMultiplier={v3MaxScale.button} />
            </>
          }>
          <View style={styles.head}>
            {head.eyebrow != null && (
              <Text style={styles.eyebrow} maxFontSizeMultiplier={v3MaxScale.chrome}>
                {head.eyebrow}
              </Text>
            )}
            <Text accessibilityRole="header" style={styles.title} maxFontSizeMultiplier={v3MaxScale.title}>
              {head.title}
            </Text>
            {head.chips.length > 0 && (
              <ReplayMask style={styles.chips}>
                {head.chips.map((chip) => (
                  <View key={chip} style={styles.chip}>
                    <Text style={styles.chipText} numberOfLines={1} maxFontSizeMultiplier={v3MaxScale.chrome}>
                      {chip}
                    </Text>
                  </View>
                ))}
              </ReplayMask>
            )}
            {headline != null && (
              <Text style={styles.headline} maxFontSizeMultiplier={v3MaxScale.title}>
                {headline.map((run, i) =>
                  run.lit ? (
                    <Text key={i} style={styles.lit}>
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
                  <PlanCardV3
                    copy={copy}
                    badge={row.kind === lead?.kind && leadBadge != null ? leadBadge : copy.badge}
                    selected={selected === row.kind}
                    radio={rows.length > 1}
                    disabled={row.missing}
                    onPress={() => onSelect(row.kind)}>
                    {/* The chosen plan's first charges, day by day, in its own card. */}
                    {row.kind === chosen?.kind && stops != null && <ChargeRailV3 stops={stops} />}
                  </PlanCardV3>
                </View>
              );
            })}
          </View>

          <View style={styles.includes}>
            <Text accessibilityRole="header" style={styles.includesTitle} maxFontSizeMultiplier={v3MaxScale.title}>
              {t('offer.plans.tableTitle')}
            </Text>
            {PLAN_ROWS.map((label) => (
              <View key={label} accessible style={styles.include}>
                <View style={styles.tick}>
                  <HugeiconsIcon icon={Tick02Icon} size={14} color={v3Palette.onViolet} strokeWidth={3} />
                </View>
                <Text style={styles.includeText} maxFontSizeMultiplier={v3MaxScale.body}>
                  {t(label)}
                </Text>
              </View>
            ))}
          </View>

          {onRedeemCode != null && <V3Button variant="ghost" size="small" label={t('offer.haveCode')} onPress={onRedeemCode} />}
        </V3Body>
      </V3Screen>

      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  full: { flex: 1 },
  close: { width: v3Size.target, height: v3Size.target, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.5 },
  head: { gap: v3Space.sm },
  eyebrow: { ...v3Type.label, color: v3Palette.violet },
  title: { ...v3Type.title, color: v3Palette.ink },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: v3Space.sm },
  chip: {
    paddingHorizontal: v3Space.md,
    paddingVertical: v3Space.xs,
    borderRadius: v3Radius.pill,
    backgroundColor: v3Pastels.peach,
  },
  chipText: { ...v3Type.label, color: v3Palette.ink },
  headline: { ...v3Type.heading, color: v3Palette.ink, marginTop: v3Space.xs },
  lit: { color: v3Palette.violet },
  plans: { gap: v3Space.md },
  includes: { gap: v3Space.md, marginTop: v3Space.md },
  includesTitle: { ...v3Type.heading, color: v3Palette.ink },
  include: { flexDirection: 'row', alignItems: 'center', gap: v3Space.md },
  tick: {
    width: TICK,
    height: TICK,
    borderRadius: TICK / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: v3Palette.violet,
  },
  includeText: { ...v3Type.body, color: v3Palette.ink, flex: 1 },
  notice: { ...v3Type.caption, color: v3Palette.inkMuted, textAlign: 'center' },
  confirm: { ...v3Type.label, color: v3Palette.ink, textAlign: 'center' },
  terms: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: v3Space.sm },
  termsText: { ...v3Type.fine, color: v3Palette.inkMuted, flexShrink: 1, textAlign: 'center' },
});
