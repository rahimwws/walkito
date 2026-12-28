import ArrowDown01Icon from '@hugeicons/core-free-icons/ArrowDown01Icon';
import Calendar03Icon from '@hugeicons/core-free-icons/Calendar03Icon';
import Clock01Icon from '@hugeicons/core-free-icons/Clock01Icon';
import LockIcon from '@hugeicons/core-free-icons/LockIcon';
import Notification01Icon from '@hugeicons/core-free-icons/Notification01Icon';
import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useState } from 'react';
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, ReduceMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { dim } from '@/features/onboarding-offer';
import { fonts, LEGAL, ROUTINE_STILLS, v3MaxScale } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { REPLAY_MASK } from '@/shared/ui/replay-mask';
import { ModalStatusBar } from '@/shared/ui/root-modal';

import type { Bill } from '../../model/receipt';
import { Primary } from './checkout';
import { checkout as c } from './palette';
import { PlanCard } from './plan-card';

export type Action = { label: string; run: () => void };

type Props = {
  title: string;
  name?: string;
  sub?: string;
  scene?: string;
  lines?: readonly string[];
  following?: string;
  until?: string;
  previousPrice?: string;
  billedPrice?: string;
  exit: Action;
  primary?: Action;
  secondary?: Action;
  receipt?: Bill;
  options?: { bill: Bill; selected: boolean; run: () => void }[];
  other?: () => void;
  details?: boolean;
  terms?: string;
  notice?: string | null;
  busy?: boolean;
  restore?: () => void;
  redeem?: () => void;
};

function Dates({ receipt, details = false }: { receipt: Bill; details?: boolean }) {
  return (
    <View style={details ? s.timeline : s.dates}>
      {receipt.dates.map((line, i, all) => {
        const last = i === all.length - 1;
        const icon = !i ? LockIcon : last ? Calendar03Icon : Notification01Icon;
        return (
          <View style={[s.date, details && s.detail]} accessible key={line}>
            {details ? <>
              {!!i && <View style={[s.rail, { top: 0 }]} />}
              {!last && <View style={[s.rail, { bottom: 0 }]} />}
              <View style={[s.badge, !i && s.start]}>
                <HugeiconsIcon icon={icon} size={23} color="#1B4C48" />
              </View>
            </> : <HugeiconsIcon icon={icon} size={16} color={c.ink} />}
            <Text maxFontSizeMultiplier={v3MaxScale.chrome} style={details ? s.detailText : s.dateText}>{line}</Text>
          </View>
        );
      })}
      {details && receipt.cancel && <Text maxFontSizeMultiplier={v3MaxScale.body} style={s.sub}>{receipt.cancel}</Text>}
    </View>
  );
}

function SelectedPlan({ receipt, other, busy, compact }: {
  receipt: Bill; other: () => void; busy: boolean; compact: boolean;
}) {
  const t = useT();
  const label = t('paymentCare.otherPlans');
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${receipt.name}. ${receipt.option}. ${label}`}
      disabled={busy} onPress={other} style={dim}>
      <View style={[s.plan, compact && s.shortPlan]}>
        <View style={s.check}><HugeiconsIcon icon={Tick02Icon} size={16} color={c.onAccent} strokeWidth={2.4} /></View>
        <View style={s.columns}>
          <View style={s.column}>
            <Text maxFontSizeMultiplier={v3MaxScale.title} style={s.planTitle}>{receipt.name}</Text>
            <Text maxFontSizeMultiplier={v3MaxScale.chrome} style={s.planNote}>{receipt.detail}</Text>
          </View>
          <Text maxFontSizeMultiplier={v3MaxScale.title} numberOfLines={1} adjustsFontSizeToFit style={s.price}>{receipt.price}</Text>
        </View>
      </View>
      <View style={s.other}>
        <Text maxFontSizeMultiplier={v3MaxScale.button} style={s.linkText}>{label}</Text>
        <HugeiconsIcon icon={ArrowDown01Icon} size={18} color={c.ink} />
      </View>
    </Pressable>
  );
}

export function ProgrammeSheet({
  title, name, sub, scene, lines, previousPrice, billedPrice, following, until, exit, primary, secondary, receipt,
  options, other, details, terms, notice, busy = false, restore, redeem,
}: Props) {
  const t = useT();
  const { width, height, fontScale } = useWindowDimensions();
  const { top, bottom, left, right } = useSafeAreaInsets();
  const compact = height < 750;
  const inline = height < 600 || !!notice;
  const expanded = fontScale > 1;
  const gutter = compact ? 14 : 20;
  const special = !other && !details;
  const [area, setArea] = useState(height);
  const [body, setBody] = useState(0);
  const ideal = top + (special ? (compact ? 145 : 220) : (compact ? 86 : 152));
  const art = expanded ? top + 56 : inline ? ideal : Math.min(ideal, Math.max(top + 56, Math.floor(area - body)));
  const side = Math.min(width - left - right, 620);
  const plan = receipt && other && <SelectedPlan receipt={receipt} other={other} busy={busy} compact={compact} />;
  const dates = receipt && !details && <Dates receipt={receipt} />;
  const footer = (
    <View style={[s.footer, expanded && s.divider, { paddingHorizontal: gutter, paddingBottom: Math.max(bottom, 4) }]}>
      {!expanded && plan}
      <View style={s.space} />
      {!expanded && dates}
      {!!notice && <Text maxFontSizeMultiplier={v3MaxScale.body} accessibilityLiveRegion="polite" style={s.notice}>{notice}</Text>}
      {!!terms && <Text maxFontSizeMultiplier={v3MaxScale.button} style={s.terms}>{terms}</Text>}
      {primary && <Primary label={busy ? t('offer3.cta.busy') : primary.label} onPress={primary.run} disabled={busy}
        billedPrice={expanded ? billedPrice : undefined} />}
      {secondary && <Pressable accessibilityRole="button" disabled={busy} onPress={secondary.run} style={link}>
        <Text maxFontSizeMultiplier={v3MaxScale.button} style={s.linkText}>{secondary.label}</Text>
      </Pressable>}
      {restore && <View style={s.legal}>
        <Pressable accessibilityRole="link" style={link} onPress={() => void Linking.openURL(LEGAL.terms)}>
          <Text maxFontSizeMultiplier={v3MaxScale.chrome} style={s.small}>{t('offer3.legal.terms')}</Text>
        </Pressable>
        <Pressable accessibilityRole="link" style={link} onPress={() => void Linking.openURL(LEGAL.privacy)}>
          <Text maxFontSizeMultiplier={v3MaxScale.chrome} style={s.small}>{t('offer3.legal.privacy')}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" style={link} disabled={busy} onPress={restore}>
          <Text maxFontSizeMultiplier={v3MaxScale.chrome} style={s.small}>{t('paymentCare.restore')}</Text>
        </Pressable>
      </View>}
    </View>
  );
  return (
    <Animated.View entering={FadeIn.duration(160).reduceMotion(ReduceMotion.System)}
      style={[s.page, { paddingLeft: left, paddingRight: right }]} {...REPLAY_MASK}>
      <ModalStatusBar style="dark" />
      <View style={s.frame}>
        <ScrollView style={!inline && s.scroll} contentInsetAdjustmentBehavior="never"
          onLayout={event => setArea(event.nativeEvent.layout.height)}>
          <View style={[s.hero, { minHeight: scene ? art : top + 54, paddingTop: top, paddingHorizontal: 16 }]}>
            {scene && ROUTINE_STILLS[scene] && <>
              <Image source={ROUTINE_STILLS[scene]} resizeMode="cover" style={[s.scene, {
                height: Math.max(side, art), top: Math.min(0, (art - side) * 0.62),
              }]} />
              <View pointerEvents="none" style={s.curve}>
                <Svg width="100%" height="100%" viewBox="0 0 100 10" preserveAspectRatio="none">
                  <Path d="M0 0C0 5 13.43 9 30 9H70C86.57 9 100 5 100 0V10H0Z" fill={c.page} />
                </Svg>
              </View>
            </>}
            <Pressable accessibilityRole="button" disabled={busy} onPress={exit.run}
              style={({ pressed }) => [s.exit, dim({ pressed })]}>
              <Text maxFontSizeMultiplier={v3MaxScale.button} style={s.linkText}>{exit.label}</Text>
            </Pressable>
          </View>
          <View onLayout={event => setBody(event.nativeEvent.layout.height)}
            style={{ paddingHorizontal: gutter, paddingTop: compact ? 7 : special ? 24 : 10 }}>
            {expanded && plan}
            {!!name && <Text maxFontSizeMultiplier={v3MaxScale.chrome} style={s.name}>{name}</Text>}
            <View style={s.headline}>
              <Text maxFontSizeMultiplier={v3MaxScale.display} accessibilityRole="header" style={[s.title, compact && s.compact]}>{title}</Text>
              {!!previousPrice && <Text maxFontSizeMultiplier={v3MaxScale.chrome} style={s.previous}>{previousPrice}</Text>}
            </View>
            {!!sub && <Text maxFontSizeMultiplier={v3MaxScale.body} style={s.sub}>{sub}</Text>}
            {!!lines?.length && <View style={[s.list, compact && s.tight]}>
              {lines.map((line, i) => (
                <View style={s.line} key={i}>
                  <HugeiconsIcon icon={Tick02Icon} size={18} strokeWidth={2} color="#38716B" />
                  <Text maxFontSizeMultiplier={v3MaxScale.body} style={s.item}>{line}</Text>
                </View>
              ))}
            </View>}
            {following && <View style={s.rules}>
              {[following, until].map((line, i) => line && <View style={s.rule} key={line}>
                <HugeiconsIcon icon={i ? Clock01Icon : LockIcon} size={21} color={c.dot} />
                <Text maxFontSizeMultiplier={v3MaxScale.body} style={s.ruleText}>{line}</Text>
              </View>)}
            </View>}
            {details && receipt && <Dates receipt={receipt} details />}
            {expanded && dates}
            {options && <View style={s.answers}>
              {options.map(({ bill, selected, run }) => <PlanCard key={bill.name} receipt={bill} checked={selected} busy={busy} onPress={run} />)}
              {redeem && <Pressable accessibilityRole="button" style={link} disabled={busy} onPress={redeem}>
                <Text maxFontSizeMultiplier={v3MaxScale.button} style={s.linkText}>{t('offer.haveCode')}</Text>
              </Pressable>}
            </View>}
          </View>
          {inline && footer}
        </ScrollView>
        {!inline && footer}
      </View>
    </Animated.View>
  );
}

const link = ({ pressed }: { pressed: boolean }) => [s.link, dim({ pressed })];
const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: c.page },
  frame: { flex: 1, width: '100%', maxWidth: 620, alignSelf: 'center' },
  scroll: { flexGrow: 0, flexShrink: 1 },
  hero: { overflow: 'hidden', paddingBottom: 10 },
  scene: { position: 'absolute', left: 0, right: 0, width: 'auto', backgroundColor: c.plate },
  curve: { position: 'absolute', bottom: -1, left: 0, right: 0, height: '15%' },
  exit: { minHeight: 44, alignSelf: 'flex-end', borderRadius: 25, backgroundColor: c.white, justifyContent: 'center', paddingHorizontal: 18, boxShadow: '0 1px 10px #201C3214' },
  name: { ...fonts.regular(17, -0.32), lineHeight: 20, marginBottom: 4, color: c.secondary, textAlign: 'center' },
  headline: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'baseline', columnGap: 10, rowGap: 4 },
  title: { ...fonts.bold(30, -1.12), color: c.ink, textAlign: 'center', lineHeight: 34, maxWidth: '100%' },
  compact: { ...fonts.bold(26, -0.85), lineHeight: 29 },
  previous: { ...fonts.regular(21, -0.5), color: c.secondary, textDecorationLine: 'line-through' },
  sub: { ...fonts.regular(17, -0.4), color: c.secondary, marginTop: 6, lineHeight: 21, textAlign: 'center' },
  list: { paddingTop: 13, paddingBottom: 16, gap: 6 },
  tight: { paddingTop: 8, paddingBottom: 9, gap: 2 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  item: { ...fonts.regular(17, -0.52), lineHeight: 20, color: c.ink, flexShrink: 1 },
  answers: { paddingTop: 24, gap: 12 },
  rules: { paddingVertical: 16 },
  rule: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 13, borderBottomColor: c.divider, borderBottomWidth: 1 },
  ruleText: { ...fonts.regular(17, -0.35), lineHeight: 22, color: c.ink, flexShrink: 1 },
  footer: { flexGrow: 1 },
  divider: { borderTopColor: c.divider, borderTopWidth: 1, paddingTop: 10 },
  space: { flexGrow: 1 },
  plan: { minHeight: 79, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 18, backgroundColor: c.white, borderWidth: 2, borderColor: '#76D8D0' },
  shortPlan: { minHeight: 68, paddingVertical: 7 },
  check: { backgroundColor: c.accent, width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  columns: { flex: 1, flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  column: { maxWidth: '100%', gap: 2 },
  planTitle: { ...fonts.semibold(19, -0.55), color: c.ink },
  planNote: { ...fonts.regular(17, -0.4), color: c.ink },
  price: { ...fonts.bold(25, -0.85), color: c.ink, marginLeft: 'auto', maxWidth: '100%' },
  other: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, minHeight: 45 },
  dates: { borderTopWidth: 1, borderColor: c.divider, flexDirection: 'row', flexWrap: 'wrap', columnGap: 12, rowGap: 5, justifyContent: 'space-evenly', paddingVertical: 9 },
  date: { flexDirection: 'row', gap: 5, alignItems: 'center', maxWidth: '100%' },
  dateText: { ...fonts.regular(17, -0.4), color: c.ink, flexShrink: 1 },
  timeline: { paddingVertical: 16, maxWidth: 315, width: '100%', alignSelf: 'center' },
  detail: { minHeight: 64, gap: 16 },
  rail: { position: 'absolute', height: '50%', left: 22, width: 2, backgroundColor: c.accent },
  badge: { width: 46, height: 46, borderRadius: 23, backgroundColor: '#DAF5F1', justifyContent: 'center', alignItems: 'center' },
  start: { backgroundColor: c.accent },
  detailText: { ...fonts.semibold(21, -0.6), color: c.ink, flexShrink: 1 },
  terms: { ...fonts.regular(16, -0.24), color: c.secondary, lineHeight: 20, textAlign: 'center', marginBottom: 10 },
  notice: { ...fonts.medium(17), color: c.ink, textAlign: 'center', marginBottom: 10 },
  legal: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-evenly', columnGap: 8 },
  link: { minHeight: 44, minWidth: 44, maxWidth: '100%', alignItems: 'center', justifyContent: 'center' },
  linkText: { ...fonts.medium(17, -0.38), textAlign: 'center', color: c.ink, flexShrink: 1 },
  small: { ...fonts.regular(15, -0.4), maxWidth: '100%', color: c.secondary, textAlign: 'center' },
});
