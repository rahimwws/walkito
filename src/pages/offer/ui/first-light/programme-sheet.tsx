import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { StatusBar } from 'expo-status-bar';
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, ReduceMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { dim } from '@/features/onboarding-offer';
import { fonts, LEGAL, ROUTINE_STILLS } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { REPLAY_MASK } from '@/shared/ui/replay-mask';

import type { Bill } from '../../model/receipt';
import { Primary } from './checkout';
import { checkout as c } from './palette';
import { PlanCard } from './plan-card';

export type Action = { label: string; run: () => void };

type Props = {
  title: string;
  sub?: string;
  scene?: string;
  lines?: readonly string[];
  exit: Action;
  primary?: Action;
  secondary?: Action;
  answers?: Action[];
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

export function ProgrammeSheet({
  title, sub, scene, lines, exit, primary, secondary, answers, receipt, options, other, details,
  terms, notice, busy = false, restore, redeem,
}: Props) {
  const t = useT();
  const { width, height, fontScale } = useWindowDimensions();
  const { top, bottom, left, right } = useSafeAreaInsets();
  const compact = height < 750;
  const inline = height < 600 || fontScale > 1.12 || !!notice;
  const gutter = width < 390 ? 17 : 21;
  const footer = (
    <View style={[s.footer, { paddingHorizontal: gutter, paddingBottom: Math.max(bottom, 6) }]}>
      {receipt && other && (
        <Pressable accessibilityRole="button" accessibilityLabel={`${receipt.option}. ${t('paymentCare.otherPlans')}`}
          disabled={busy} onPress={other} style={({ pressed }) => [s.plan, dim({ pressed })]}>
          <View style={s.column}>
            <Text style={s.planTitle}>{receipt.name}</Text>
            <Text style={s.planNote}>{receipt.detail}</Text>
          </View>
          <View style={s.cost}>
            <Text style={s.planTitle}>{receipt.price}</Text>
            <Text style={s.other}>{t('paymentCare.otherPlans')}</Text>
          </View>
        </Pressable>
      )}
      {receipt && !details && (
        <View style={s.dates}>
          {receipt.dates.map(line => <Text style={s.date} key={line}>{line}</Text>)}
        </View>
      )}
      {notice && <Text accessibilityLiveRegion="polite" style={s.notice}>{notice}</Text>}
      {terms && <Text style={s.terms}>{terms}</Text>}
      {primary && <Primary label={busy ? t('offer3.cta.busy') : primary.label} onPress={primary.run} disabled={busy} />}
      {secondary && <Pressable accessibilityRole="button" disabled={busy} onPress={secondary.run} style={link}>
        <Text style={s.linkText}>{secondary.label}</Text>
      </Pressable>}
      {restore && (
        <View style={s.legal}>
          <Pressable accessibilityRole="link" style={link} onPress={() => void Linking.openURL(LEGAL.terms)}>
            <Text style={s.small}>{t('offer3.legal.terms')}</Text>
          </Pressable>
          <Pressable accessibilityRole="link" style={link} onPress={() => void Linking.openURL(LEGAL.privacy)}>
            <Text style={s.small}>{t('offer3.legal.privacy')}</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
  return (
    <Animated.View entering={FadeIn.duration(160).reduceMotion(ReduceMotion.System)}
      style={[s.page, { paddingLeft: left, paddingRight: right }]} {...REPLAY_MASK}>
      <StatusBar style="dark" />
      <View style={s.frame}>
        <View pointerEvents="box-none" style={[s.header, { top: top + 4, right: gutter, left: gutter }]}>
          {restore && <Pressable accessibilityRole="button" disabled={busy} onPress={restore}
            style={({ pressed }) => [s.exit, dim({ pressed })]}>
            <Text style={s.linkText}>{t('paymentCare.restore')}</Text>
          </Pressable>}
          <Pressable accessibilityRole="button" disabled={busy} onPress={exit.run} style={({ pressed }) => [s.exit, s.right, dim({ pressed })]}>
            <Text style={s.linkText}>{exit.label}</Text>
          </Pressable>
        </View>
        <ScrollView style={s.scroll} contentContainerStyle={s.content} contentInsetAdjustmentBehavior="never">
          {scene && ROUTINE_STILLS[scene]
            ? <Image source={ROUTINE_STILLS[scene]} resizeMode="cover" style={[s.scene, {
              height: top + (other ? (compact ? 64 : 124) : (compact ? 128 : 206)),
            }]} />
            : <View style={{ height: top + 54 }} />}
          <View style={[s.body, { paddingHorizontal: gutter }, compact && s.short, !other && s.room]}>
            <Text accessibilityRole="header" style={[s.title, compact && s.compact]}>{title}</Text>
            {!!sub && <Text style={s.sub}>{sub}</Text>}
            {!!lines?.length && (
              <View style={[s.list, compact && s.tight]}>
                {lines.map((line, i) => (
                  <View style={s.line} key={i}>
                    <HugeiconsIcon icon={Tick02Icon} size={19} strokeWidth={2.6} color={c.dot} />
                    <Text style={s.item}>{line}</Text>
                  </View>
                ))}
              </View>
            )}
            {details && receipt && <View style={s.answers}>
              {receipt.dates.map(line => <Text key={line} style={s.detail}>{line}</Text>)}
              {receipt.cancel && <Text style={s.sub}>{receipt.cancel}</Text>}
            </View>}
            {options && <View style={s.answers}>
              {options.map(({ bill, selected, run }) => <PlanCard key={bill.name} receipt={bill} checked={selected} busy={busy} onPress={run} />)}
              {redeem && <Pressable accessibilityRole="button" style={link} disabled={busy} onPress={redeem}>
                <Text style={s.linkText}>{t('offer.haveCode')}</Text>
              </Pressable>}
            </View>}
            {answers && <View style={s.answers}>
              {answers.map(({ label, run }) => (
                <Pressable key={label} accessibilityRole="button" disabled={busy} onPress={run}
                  style={({ pressed }) => [s.answer, dim({ pressed })]}>
                  <Text style={s.answerLabel}>{label}</Text>
                </Pressable>
              ))}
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
  header: { position: 'absolute', zIndex: 2, flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  exit: { minHeight: 44, minWidth: 44, borderRadius: 24, backgroundColor: c.white, justifyContent: 'center', paddingHorizontal: 14, flexShrink: 1 },
  right: { marginLeft: 'auto' },
  scroll: { flex: 1 },
  content: { flexGrow: 1 },
  scene: { width: '100%', backgroundColor: c.plate },
  body: { flexGrow: 1, paddingTop: 12 },
  short: { paddingTop: 6 },
  room: { paddingTop: 26, paddingBottom: 22 },
  title: { ...fonts.bold(31, -1.1), color: c.ink, textAlign: 'center', lineHeight: 35 },
  compact: { ...fonts.bold(26, -0.85), lineHeight: 29 },
  sub: { ...fonts.regular(18, -0.4), color: c.secondary, marginTop: 7, lineHeight: 22, textAlign: 'center' },
  list: { paddingVertical: 18, gap: 9, flexGrow: 1, justifyContent: 'center' },
  tight: { paddingVertical: 7, gap: 4 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  item: { ...fonts.regular(17, -0.4), lineHeight: 21, color: c.ink, flexShrink: 1 },
  answers: { paddingTop: 24, gap: 12 },
  answer: { minHeight: 61, justifyContent: 'center', paddingHorizontal: 18, paddingVertical: 13, borderRadius: 19, backgroundColor: c.white, borderColor: c.divider, borderWidth: 1 },
  answerLabel: { ...fonts.medium(19, -0.4), color: c.ink },
  detail: { ...fonts.semibold(22, -0.5), color: c.ink, paddingVertical: 16, borderBottomColor: c.divider, borderBottomWidth: 1 },
  footer: { paddingTop: 4 },
  plan: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10, paddingHorizontal: 13, paddingVertical: 10, borderRadius: 18, backgroundColor: c.white, borderWidth: 2, borderColor: c.accent },
  column: { flexShrink: 1, gap: 2 },
  cost: { flexShrink: 1, alignItems: 'flex-end', gap: 2 },
  planTitle: { ...fonts.bold(20, -0.5), color: c.ink },
  planNote: { ...fonts.medium(17, -0.4), color: c.onAccent },
  other: { ...fonts.regular(17, -0.4), color: c.secondary, textDecorationLine: 'underline', textAlign: 'right' },
  dates: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 16, rowGap: 4, justifyContent: 'center', paddingVertical: 8 },
  date: { ...fonts.medium(17, -0.45), color: c.ink },
  terms: { ...fonts.regular(17, -0.38), color: c.secondary, lineHeight: 20, textAlign: 'center', marginBottom: 10 },
  notice: { ...fonts.medium(17), color: c.ink, textAlign: 'center', marginBottom: 10 },
  legal: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-evenly', columnGap: 10 },
  link: { minHeight: 44, minWidth: 44, alignItems: 'center', justifyContent: 'center' },
  linkText: { ...fonts.medium(17, -0.38), textAlign: 'center', color: c.ink },
  small: { ...fonts.regular(17, -0.4), color: c.secondary, textAlign: 'center' },
});
