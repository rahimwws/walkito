import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  firstStepPendingAt,
  firstStepTimeOfDay,
  notificationsAllowed,
  notificationsAskable,
  requestNotificationAccess,
  setReminderEnabled,
  useReminderEnabled,
} from '@/entities/notifications';
import { colors, fonts } from '@/shared/config';
import { track } from '@/shared/lib/analytics';
import { useT, type Key } from '@/shared/lib/i18n';
import { MascotStill, waveRig } from '@/shared/ui/mascot';
import { SIDE, SkipLink, SlabButton } from '@/shared/ui/ref-kit';

import { tomorrowMode, type ReminderStatus } from '../../model/tomorrow-care';
import { TITLE_SCALE } from './kit';

async function readStatus(): Promise<ReminderStatus> {
  if (await notificationsAllowed()) return { permission: 'granted', pendingAt: await firstStepPendingAt() };
  return { permission: (await notificationsAskable()) ? 'ask' : 'blocked', pendingAt: null };
}

/** What the reminders say, as they arrive: the app's own texts, never made up for the picture. */
const PREVIEWS: readonly Key[] = ['notifications.trialScoreTitle', 'notifications.sessionMobility', 'notifications.trialPlainBody'];

/**
 * Alan's "Turn on notifications": the reminders stacked as they would arrive,
 * a title, one line and the button. The morning reminder at her wake time
 * from the onboarding (changed in Settings); shown only when there is
 * something to turn on, otherwise it hands straight on.
 */
export function NotifyScreen({ dayOne, onDone }: { dayOne: boolean; onDone: () => void }) {
  const t = useT();
  const insets = useSafeAreaInsets();
  const enabled = useReminderEnabled('morning');
  const [status, setStatus] = useState<ReminderStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const shown = useRef(false);
  const mode = tomorrowMode(status, enabled, false, Date.now());

  useEffect(() => {
    let live = true;
    void readStatus().then(
      (current) => { if (live) setStatus(current); },
      () => { if (live) setStatus({ permission: 'blocked', pendingAt: null }); },
    );
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    if (status == null) return;
    if (mode !== 'choose') {
      onDone();
      return;
    }
    if (dayOne && !shown.current && status.permission === 'ask') {
      shown.current = true;
      track('notif_ask_day1_shown');
    }
  }, [status, mode, dayOne, onDone]);

  const enable = async () => {
    if (busy || status == null) return;
    setBusy(true);
    try {
      if (status.permission === 'ask') {
        const granted = await requestNotificationAccess(dayOne ? 'day1_done' : 'finish');
        if (dayOne) track('notif_ask_day1_answered', { granted });
        if (!granted) return;
      }
      await setReminderEnabled('morning', true, firstStepTimeOfDay());
    } catch {
      // Nothing to show: the reminder can be set in Settings.
    } finally {
      setBusy(false);
      onDone();
    }
  };

  if (status == null || mode !== 'choose') return <View style={styles.fill} />;

  return (
    <ScrollView contentInsetAdjustmentBehavior="never" contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 16) }}>
      <SkipLink label={t('onboarding.cta.skip')} onPress={onDone} />
      <View style={styles.stack} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <View style={styles.back} />
        {PREVIEWS.map((key) => (
          <View key={key} style={styles.preview}>
            <View style={styles.avatar}>
              <MascotStill rig={waveRig} size={40} />
            </View>
            <Text style={styles.previewText} numberOfLines={2}>
              {t(key)}
            </Text>
          </View>
        ))}
      </View>
      <View style={styles.bottom}>
        <Text style={styles.title} accessibilityRole="header" maxFontSizeMultiplier={TITLE_SCALE}>
          {t('relief.notify.title')}
        </Text>
        <Text style={styles.body}>{t('relief.notify.body')}</Text>
        <SlabButton label={t('relief.notify.enable')} onPress={() => void enable()} style={styles.button} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  stack: { marginTop: 148, marginBottom: 48, alignItems: 'center', gap: 10 },
  back: { position: 'absolute', top: -39, width: 196, bottom: 70, borderRadius: 22, backgroundColor: colors.accentSoft },
  preview: {
    width: 294,
    minHeight: 64,
    borderRadius: 20,
    borderCurve: 'continuous',
    backgroundColor: colors.surface,
    boxShadow: '0 3px 16px rgba(30,25,72,0.08)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 12,
  },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  previewText: { ...fonts.regular(17), lineHeight: 22, color: colors.text, flex: 1 },
  bottom: { marginHorizontal: SIDE, marginTop: 'auto', gap: 12 },
  title: { ...fonts.semibold(26), color: colors.text },
  body: { ...fonts.regular(19), lineHeight: 24, color: colors.text2 },
  button: { marginTop: 28 },
});
