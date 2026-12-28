import ArrowLeft01Icon from '@hugeicons/core-free-icons/ArrowLeft01Icon';
import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Image, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, ReduceMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { dim, mint, onMint } from '@/features/onboarding-offer';
import { exerciseCovers, fonts, ROUTINE_STILLS, v3MaxScale } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { REPLAY_MASK } from '@/shared/ui/replay-mask';
import { ModalStatusBar } from '@/shared/ui/root-modal';

import { Primary } from './checkout';
import type { Action } from './programme-sheet';

type Props = {
  title: string;
  sub?: string;
  scene?: string;
  prompt?: 'permission' | 'softer';
  exit: Action;
  back?: () => void;
  primary?: Action;
  secondary?: Action;
  answers?: Action[];
  busy?: boolean;
  notice?: string | null;
};

export function ProgrammeFollowup({ title, sub, scene, prompt, exit, back, primary, secondary, answers, busy = false, notice }: Props) {
  const t = useT();
  const { height, width, fontScale } = useWindowDimensions();
  const { top, bottom, left, right } = useSafeAreaInsets();
  const compact = height < 750;
  const picture = prompt === 'softer' ? exerciseCovers.sole_massage : scene && ROUTINE_STILLS[scene];
  const permission = prompt === 'permission';
  const side = compact ? 14 : 16;
  return (
    <Animated.View entering={FadeIn.duration(160).reduceMotion(ReduceMotion.System)}
      style={[s.page, { paddingTop: top + 4, paddingLeft: left + side, paddingRight: right + side }]} {...REPLAY_MASK}>
      <ModalStatusBar style="light" />
      <View style={s.frame}>
        <View style={s.header}>
          <Pressable accessibilityRole="button" accessibilityLabel={back ? t('common.back') : exit.label}
            disabled={busy} onPress={back ?? exit.run} style={({ pressed }) => [s.back, dim({ pressed })]}>
            <HugeiconsIcon icon={ArrowLeft01Icon} size={20} color="#FFFFFF" />
          </Pressable>
          <View style={s.track}><View style={s.progress} /></View>
        </View>
        <ScrollView contentInsetAdjustmentBehavior="never" contentContainerStyle={{
          flexGrow: 1, paddingTop: compact ? 16 : 26, paddingBottom: Math.max(bottom, 12),
        }}>
          {!!picture && <Image source={picture} resizeMode="cover" style={[s.picture, {
            height: compact ? 178 : Math.min(width - side * 2, height * 0.39), marginBottom: compact ? 16 : 26,
          }]} />}
          {permission && <View style={s.notification} accessible>
            <Image source={require('@assets/icon-small.webp')} accessible={false} style={s.icon} />
            <View style={s.banner}>
              <View style={s.brand}>
                <Text maxFontSizeMultiplier={v3MaxScale.chrome} style={s.app}>{t('splash.wordmark')}</Text>
                <Text maxFontSizeMultiplier={v3MaxScale.chrome} style={s.time}>{t('onboarding.notify.bannerTime')}</Text>
              </View>
              <Text maxFontSizeMultiplier={v3MaxScale.title} style={s.app}>{t('sell.offers')}</Text>
            </View>
          </View>}
          <Text maxFontSizeMultiplier={answers ? v3MaxScale.title : v3MaxScale.display} accessibilityRole="header" style={answers ? s.question : permission ? s.permission
            : fontScale > 2 ? s.large : compact ? s.short : s.title}>{title}</Text>
          {!!sub && <Text maxFontSizeMultiplier={v3MaxScale.body} style={s.body}>{sub}</Text>}
          {answers && <View style={s.answers}>
            {answers.map(({ label, run }) => (
              <Pressable key={label} accessibilityRole="button" disabled={busy} onPress={run}
                style={({ pressed }) => [s.answer, compact && s.compact, pressed && s.pressed]}>
                <Text maxFontSizeMultiplier={v3MaxScale.button} style={s.label}>{label}</Text>
                <View style={s.circle} />
              </Pressable>
            ))}
          </View>}
          {primary && prompt && <View style={s.actions}>
            {!!notice && <Text maxFontSizeMultiplier={v3MaxScale.body} accessibilityLiveRegion="polite" style={s.body}>{notice}</Text>}
            <View style={s.prompt}>
              {permission && <Pressable accessibilityRole="button" disabled={busy} onPress={exit.run}
                style={({ pressed }) => [s.link, dim({ pressed })]}>
                <Text maxFontSizeMultiplier={v3MaxScale.button} style={s.linkText}>{exit.label}</Text>
              </Pressable>}
              <Pressable accessibilityRole="button" disabled={busy} onPress={primary.run}
                style={({ pressed }) => [s.next, dim({ pressed: busy || pressed })]}>
                <Text maxFontSizeMultiplier={v3MaxScale.button} style={s.nextLabel}>{primary.label}</Text>
                <HugeiconsIcon icon={ArrowRight01Icon} size={19} color={onMint} />
              </Pressable>
            </View>
          </View>}
          {primary && !prompt && <View style={s.actions}>
            {!!notice && <Text maxFontSizeMultiplier={v3MaxScale.body} accessibilityLiveRegion="polite" style={s.body}>{notice}</Text>}
            <Primary label={busy ? t('offer3.cta.busy') : primary.label} onPress={primary.run} disabled={busy} />
            {[secondary, exit].map(item => item && (
              <Pressable key={item.label} accessibilityRole="button" disabled={busy} onPress={item.run}
                style={({ pressed }) => [s.link, dim({ pressed })]}>
                <Text maxFontSizeMultiplier={v3MaxScale.button} style={s.linkText}>{item.label}</Text>
              </Pressable>
            ))}
          </View>}
        </ScrollView>
      </View>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#211D30' },
  frame: { flex: 1, width: '100%', maxWidth: 588, alignSelf: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 48 },
  back: { width: 44, height: 44, borderRadius: 22, borderColor: '#FFFFFF62', borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
  track: { flex: 1, height: 3, backgroundColor: '#40394E', borderRadius: 2 },
  progress: { width: '91%', height: 3, backgroundColor: mint, borderRadius: 2 },
  picture: { width: '100%', borderRadius: 22, borderCurve: 'continuous' },
  title: { ...fonts.display(36, -1.15), lineHeight: 41, color: '#F5F5F7' },
  short: { ...fonts.display(30, -1), lineHeight: 35, color: '#F5F5F7' },
  large: { ...fonts.display(22, -0.55), lineHeight: 26, color: '#F5F5F7' },
  body: { ...fonts.regular(18, -0.35), lineHeight: 25, marginTop: 14, color: '#F5F5F7' },
  question: { ...fonts.regular(23, -0.55), lineHeight: 28, color: '#F5F5F7' },
  permission: { ...fonts.semibold(29, -0.85), lineHeight: 34, color: '#F5F5F7' },
  notification: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#E1E0E4', borderRadius: 24, padding: 15, marginTop: 18, marginBottom: 32 },
  icon: { width: 44, height: 44, borderRadius: 11 },
  banner: { flex: 1, gap: 3 },
  brand: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', columnGap: 8 },
  app: { ...fonts.semibold(17, -0.35), lineHeight: 21, color: '#211D30' },
  time: { ...fonts.regular(17, -0.3), lineHeight: 21, color: '#55515F' },
  answers: { marginTop: 24, gap: 5 },
  answer: { flexDirection: 'row', alignItems: 'center', padding: 12, minHeight: 66, gap: 14, borderRadius: 12 },
  compact: { minHeight: 52, paddingVertical: 6 },
  pressed: { backgroundColor: '#302B40' },
  label: { ...fonts.regular(18, -0.38), lineHeight: 24, color: '#F5F5F7', flex: 1, minWidth: 0 },
  circle: { height: 22, width: 22, borderRadius: 11, borderWidth: 1, borderColor: '#918CA1' },
  actions: { flexGrow: 1, justifyContent: 'flex-end', paddingTop: 18, gap: 6 },
  prompt: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, alignItems: 'center', justifyContent: 'flex-end' },
  next: { flexDirection: 'row', maxWidth: '100%', minHeight: 50, alignItems: 'center', borderRadius: 30, gap: 13, paddingVertical: 10, paddingHorizontal: 21, backgroundColor: mint },
  nextLabel: { ...fonts.medium(18, -0.35), color: onMint, flexShrink: 1, textAlign: 'center' },
  link: { minHeight: 44, justifyContent: 'center', alignItems: 'center' },
  linkText: { ...fonts.regular(17, -0.3), color: '#F5F5F7', textAlign: 'center' },
});
