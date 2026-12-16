import ArrowLeft02Icon from '@hugeicons/core-free-icons/ArrowLeft02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useReducer } from 'react';
import { ActivityIndicator, Alert, AppState, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { useIntake } from '@/entities/profile';
import { allLogs, gentleDayToday, isFirstStepTime, sessions, usePlanVersion } from '@/entities/program';
import { openStoreSubscriptions, trialDay, useSubscription, useTrialWindow } from '@/entities/purchase';
import { fonts } from '@/shared/config';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { idleRig } from '@/shared/ui/mascot';
import { ReplayMask } from '@/shared/ui/replay-mask';
import { plainOf } from '@/shared/ui/v3/display';

import { currentTrial, recapOf } from '../model/recap';

export function TrialReviewPage() {
  const t = useT();
  const language = useLanguage();
  const { height, width, fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const held = useSubscription();
  const gentle = gentleDayToday(Date.now(), useIntake());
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
  const end = new Intl.DateTimeFormat(language, {
    month: 'short', day: 'numeric',
    year: expiry && new Date(now).getFullYear() !== new Date(expiry).getFullYear() ? 'numeric' : undefined,
  });
  const dockInScroll = height < 520 || fontScale > 1.65;
  const actions = (
    <View style={[s.footer, { paddingBottom: insets.bottom + 16 }]}>
      <Pressable accessibilityRole="button" onPress={canKeep ? close : manage}
        style={({ pressed }) => [s.button, s.primary, pressed && s.dim]}>
        <Text style={s.primaryLabel}>{canKeep ? t('trialRecap.keep') : manageLabel}</Text>
      </Pressable>
      {canCancel && (
        <Pressable accessibilityRole="button" onPress={howToCancel} style={({ pressed }) => [s.button, pressed && s.dim]}>
          <Text style={s.secondaryLabel}>{t('trialRecap.how')}</Text>
        </Pressable>
      )}
    </View>
  );

  return (
    <ReplayMask style={s.page}>
      <StatusBar style="dark" />
      <ScrollView style={s.full} contentContainerStyle={s.scroll} contentInsetAdjustmentBehavior="never">
        <View>
          <Svg width="100%" height={Math.min(width * 227 / 393, 300)} viewBox="0 0 393 227" preserveAspectRatio="xMidYMax slice">
            <Rect width={393} height={227} fill="#D6C3FF" />
            <Circle cx={197} cy={170} r={112} fill="#AD8AF1" />
            <Circle cx={197} cy={170} r={85} fill="#8058DB" />
            <Path fill="#201733" transform="translate(0 19) scale(.19 .128)" d={[...idleRig.faces.rest.eyes, idleRig.faces.rest.mouth].join(' ')} />
            <Path fill="#FFFFFF" d="M108 64Q110 60 112 64L118 79 133 84Q137 86 133 89L118 94 112 109Q110 113 108 109L102 94 88 89Q84 86 88 84L102 79Z" />
            <Path fill="#EDE4FF" d="M295 149l3 5 5 3-5 2-3 5-3-5-5-2 5-3Z" />
            <Circle cx={295} cy={175} r={2.4} fill="#FFFFFF" />
            <Path d="M0 226Q196 164 393 226V227H0Z" fill="#FFFFFF" />
          </Svg>
          <Pressable accessibilityRole="button" accessibilityLabel={t('common.close')} onPress={close}
            style={({ pressed }) => [s.back, { top: insets.top + 14 }, pressed && s.dim]}>
            <HugeiconsIcon icon={ArrowLeft02Icon} color="#393837" size={24} strokeWidth={2.6} />
          </Pressable>
        </View>
        <View style={s.content}>
          <Text accessibilityRole="header" style={s.title}>{plainOf(title)}</Text>
          {trial != null && stats != null ? (
            <>
              <View style={[s.card, { marginHorizontal: width < 360 || fontScale > 1.15 ? 0 : 32 }]}>
                <Text style={s.date}>{t('trialRecap.day', { date: date.format(now), day: trial.day })}</Text>
                <Text style={s.summary}>{t('trialRecap.summary', {
                  sessions: t('pages.plan.sessionCount', { count: stats.sessions }),
                  mornings: t('trialRecap.countMornings', { count: stats.readings.length }),
                })}</Text>
              </View>
              {stats.pause && (
                <View style={s.safety}>
                  <Text accessibilityRole="header" style={s.warning}>{t('trialRecap.pause')}</Text>
                  <Text style={s.copy}>{t('gentleCare.safety')}</Text>
                </View>
              )}
              <Text style={s.copy}>{t('trialRecap.end', { date: end.format(trial.expiresAt).replace(/\.$/, '') })}</Text>
              <Text style={s.copy}>{t(`trialRecap.renewal.${trial.renewal}`)}</Text>
              {canKeep && (
                <Pressable accessibilityRole="button" onPress={manage} style={({ pressed }) => [s.manage, pressed && s.dim]}>
                  <Text style={s.manageLink}>{manageLabel}</Text>
                </Pressable>
              )}
            </>
          ) : held === undefined ? (
            <ActivityIndicator accessibilityLabel={t('trialRecap.checking')} style={s.empty} size="large" color="#5940C7" />
          ) : (
            <Text style={[s.copy, s.empty]}>{t('trialRecap.unavailable')}</Text>
          )}
        </View>
        {dockInScroll && actions}
      </ScrollView>
      {!dockInScroll && actions}
    </ReplayMask>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#FFFFFF' },
  full: { flex: 1 },
  scroll: { flexGrow: 1 },
  back: { position: 'absolute', left: 14, height: 44, width: 44, alignItems: 'center', justifyContent: 'center' },
  content: { paddingHorizontal: 24, paddingBottom: 20, marginTop: -4, flexGrow: 1 },
  title: { ...fonts.bold(23, -0.45), lineHeight: 29, textAlign: 'center', color: '#363534' },
  card: { marginVertical: 30, minHeight: 74, gap: 4, paddingHorizontal: 10, paddingVertical: 12, justifyContent: 'center', borderRadius: 16, borderCurve: 'continuous', backgroundColor: '#EDF5F1' },
  date: { ...fonts.regular(14), lineHeight: 18, color: '#666866', textAlign: 'center' },
  summary: { ...fonts.bold(19, -0.35), lineHeight: 24, color: '#347E4B', textAlign: 'center', fontVariant: ['tabular-nums'] },
  copy: { ...fonts.regular(16), lineHeight: 24, textAlign: 'center', color: '#4C4B49' },
  safety: { gap: 6, marginBottom: 18 },
  warning: { ...fonts.semibold(17), textAlign: 'center', color: '#393837' },
  manage: { alignSelf: 'center', justifyContent: 'center', minHeight: 44, marginTop: 18 },
  manageLink: { ...fonts.regular(14), color: '#5940C7', textAlign: 'center' },
  empty: { marginTop: 30 },
  footer: { paddingTop: 16, paddingHorizontal: 24, backgroundColor: '#FFFFFF', boxShadow: '0 -2px 6px rgba(0,0,0,0.05)', gap: 8 },
  button: { minHeight: 48, paddingHorizontal: 16, paddingVertical: 10, alignItems: 'center', justifyContent: 'center', borderRadius: 26, backgroundColor: '#FFFFFF', boxShadow: '0 2px 0 #D1D1D0' },
  primary: { backgroundColor: '#393837' },
  primaryLabel: { ...fonts.semibold(16), textAlign: 'center', color: '#FFFFFF' },
  secondaryLabel: { ...fonts.semibold(16), textAlign: 'center', color: '#393837' },
  dim: { opacity: 0.6 },
});
