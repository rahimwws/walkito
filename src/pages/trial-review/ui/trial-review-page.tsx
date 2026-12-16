import ArrowUpRight01Icon from '@hugeicons/core-free-icons/ArrowUpRight01Icon';
import Cancel01Icon from '@hugeicons/core-free-icons/Cancel01Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useRouter } from 'expo-router';
import { useEffect, useReducer } from 'react';
import { ActivityIndicator, Alert, AppState, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { allLogs, isFirstStepTime, sessions, usePlanVersion } from '@/entities/program';
import { openStoreSubscriptions, trialDay, useSubscription, useTrialWindow } from '@/entities/purchase';
import { useGentleDay } from '@/features/gentle-day';
import { colors, fonts, radius, space, target, v3Pastels } from '@/shared/config';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { useColorScheme, useTokens } from '@/shared/lib/theme';
import { Action } from '@/shared/ui/dawn';
import { FluentIcon } from '@/shared/ui/fluent-icon';
import { heartRig, MascotStill, waveRig } from '@/shared/ui/mascot';
import { ReplayMask } from '@/shared/ui/replay-mask';
import { plainOf, splitMarked } from '@/shared/ui/v3/display';

import { currentTrial, recapOf } from '../model/recap';
import { TrialHistory } from './trial-history';

export function TrialReviewPage() {
  const t = useT();
  const language = useLanguage();
  const { height, fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const theme = useTokens();
  const tint = useColorScheme() === 'dark' ? theme.colors.accentSoft : v3Pastels.butter;
  const held = useSubscription();
  const gentle = useGentleDay();
  usePlanVersion();
  const [, refresh] = useReducer((version: number) => version + 1, 0);
  const now = Date.now();
  const trial = currentTrial(held, useTrialWindow(), trialDay(now), now);
  const expiry = trial?.expiresAt;

  useEffect(() => {
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    const timer = expiry == null ? null : setTimeout(refresh, Math.max(0, expiry - Date.now()));
    return () => {
      listener.remove();
      if (timer != null) clearTimeout(timer);
    };
  }, [expiry]);

  const stats = trial == null ? null : recapOf(
    trial,
    now,
    Object.values(allLogs()).flatMap((log) => log.painEntries ?? []),
    sessions(),
    gentle,
    isFirstStepTime,
  );
  const close = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };
  const manage = () => void openStoreSubscriptions(held ?? null);
  const manageLabel = held?.familyShared ? t('trialRecap.view') : t('cancel.row.manage');
  const howToCancel = () => {
    const instructions = held?.store === 'app_store' ? t('trialRecap.apple')
      : held?.store === 'play_store' ? t('trialRecap.google') : t('trialRecap.other');
    Alert.alert(t('trialRecap.how'), instructions, [
      { text: t('common.close'), style: 'cancel' },
      { text: manageLabel, onPress: manage },
    ]);
  };
  const canKeep = trial?.renewal === 'on' && !stats?.pause;
  const canCancel = trial?.renewal === 'on' || trial?.renewal === 'unknown';
  const title = trial == null ? t('cancel.row.section') : trial.week ? t('trialRecap.week') : t('trialRecap.title');
  const date = new Intl.DateTimeFormat(language, { weekday: 'short', month: 'short', day: 'numeric' });
  const end = new Intl.DateTimeFormat(language, { month: 'long', day: 'numeric', year: 'numeric' });
  const dockInScroll = height < 520 || fontScale > 1.65;

  const actions = (
    <View style={[s.actions, { paddingBottom: Math.max(insets.bottom, 16) }]}>
      {canKeep ? <Action label={t('trialRecap.keep')} onPress={close} /> : <Action label={manageLabel} onPress={manage} />}
      {canCancel && (
        <Pressable accessibilityRole="button" onPress={howToCancel} style={({ pressed }) => [s.link, pressed && s.pressed]}>
          <Text style={s.linkLabel}>{t('trialRecap.how')}</Text>
        </Pressable>
      )}
    </View>
  );

  return (
    <ReplayMask style={s.fill}>
      <View pointerEvents="none" style={[s.wash, { experimental_backgroundImage: `linear-gradient(to bottom, ${tint}, ${theme.colors.bg})` }]} />
      <ScrollView style={s.fill} contentContainerStyle={{ paddingTop: insets.top + 8 }} contentInsetAdjustmentBehavior="never">
        <View style={s.content}>
          <View style={s.bar}>
            {trial != null && (
              <View style={s.date}>
                <FluentIcon name="book" size={20} />
                <Text style={s.day}>{t('trialRecap.day', { date: date.format(now), day: trial.day })}</Text>
              </View>
            )}
            <Pressable accessibilityRole="button" accessibilityLabel={t('common.close')} onPress={close} style={({ pressed }) => [s.close, pressed && s.pressed]}>
              <HugeiconsIcon icon={Cancel01Icon} color={colors.text} size={24} strokeWidth={2} />
            </Pressable>
          </View>
          <View style={s.heading}>
            <Text style={s.title} accessibilityRole="header" accessibilityLabel={plainOf(title)}>
              {splitMarked(title).map((run, i) => run.lit ? <Text key={i} style={s.accent}>{run.text}</Text> : run.text)}
            </Text>
            {trial != null && fontScale < 1.25 && (
              <MascotStill rig={stats?.pause ? heartRig : waveRig} size={height < 740 ? 64 : 80} surface={tint} />
            )}
          </View>
          {stats?.pause && (
            <View style={s.safety}>
              <Text style={s.strong} accessibilityRole="header">{t('trialRecap.pause')}</Text>
              <Text style={s.body}>{t('gentleCare.safety')}</Text>
            </View>
          )}
          {trial != null && stats != null ? (
            <>
              <View style={s.terms}>
                <Text style={s.strong}>{t('trialRecap.end', { date: end.format(trial.expiresAt).replace(/\.$/, '') })}</Text>
                <Text style={s.body}>{t(`trialRecap.renewal.${trial.renewal}`)}</Text>
                {canKeep && (
                  <Pressable accessibilityRole="button" onPress={manage} style={({ pressed }) => [s.manage, pressed && s.pressed]}>
                    <Text style={[s.strong, s.accent]}>{manageLabel}</Text>
                    <HugeiconsIcon icon={ArrowUpRight01Icon} color={colors.accent} size={20} strokeWidth={2} />
                  </Pressable>
                )}
              </View>
              <TrialHistory stats={stats} />
            </>
          ) : held === undefined ? (
            <ActivityIndicator accessibilityLabel={t('trialRecap.checking')} size="large" color={colors.accent} />
          ) : (
            <Text style={s.body}>{t('trialRecap.unavailable')}</Text>
          )}
        </View>
        {dockInScroll && actions}
      </ScrollView>
      {!dockInScroll && actions}
    </ReplayMask>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1 },
  wash: { position: 'absolute', top: 0, left: 0, right: 0, height: '65%' },
  content: { gap: 16, paddingHorizontal: space.screen, paddingBottom: space.card },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  date: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1, paddingVertical: 8, paddingHorizontal: 12, borderRadius: radius.card, backgroundColor: colors.surface },
  day: { ...fonts.semibold(17), color: colors.text, flexShrink: 1 },
  close: { alignItems: 'center', justifyContent: 'center', marginLeft: 'auto', width: target.min, height: target.min, borderRadius: target.min / 2, backgroundColor: colors.surface },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { ...fonts.bold(32, -0.85), color: colors.text, flex: 1 },
  accent: { color: colors.accent },
  safety: { gap: 8, padding: 16, backgroundColor: colors.surface, borderRadius: radius.card },
  terms: { gap: 4 },
  strong: { ...fonts.semibold(19), color: colors.text, flexShrink: 1 },
  body: { ...fonts.regular(17), color: colors.text, lineHeight: 24 },
  manage: { flexDirection: 'row', gap: 6, alignItems: 'center', minHeight: target.min },
  actions: { paddingHorizontal: space.screen, paddingTop: 12, gap: 4, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.separator },
  link: { alignItems: 'center', justifyContent: 'center', minHeight: target.min, paddingVertical: 8 },
  linkLabel: { ...fonts.semibold(18), color: colors.text, textAlign: 'center' },
  pressed: { opacity: 0.65 },
});
