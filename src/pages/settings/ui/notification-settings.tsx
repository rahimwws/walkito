import LockKeyIcon from '@hugeicons/core-free-icons/LockKeyIcon';
import Megaphone01Icon from '@hugeicons/core-free-icons/Megaphone01Icon';
import Notification01Icon from '@hugeicons/core-free-icons/Notification01Icon';
import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { AppState, Linking, StyleSheet, Switch, Text, View } from 'react-native';

import {
  cancelComebackPushes,
  cancelDayOneReminders,
  cancelNextDayPush,
  cancelWinback,
  firstStepTimeOfDay,
  notificationsAllowed,
  notificationsAskable,
  refresh,
  requestNotificationAccess,
  setFirstStepTime,
  setOfferPushes,
  setReminderEnabled,
  trialReminderAt,
  upcomingFirstStep,
  useOfferPushes,
  useReminderEnabled,
  wakeLabel,
  type Reminder,
} from '@/entities/notifications';
import { formatProtocolDuration } from '@/entities/protocols/routines';
import { useTrialWindow } from '@/entities/purchase';
import { momentLabel, NextQuestion, scheduledSession, situationIcon, stopped, useReminderAccess, useTimetable, weekday } from '@/features/next-session';
import { colors, fonts } from '@/shared/config';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { ReplayMask } from '@/shared/ui/replay-mask';
import { TimePicker } from '@/shared/ui/time-picker';

import { Row, Section, SwitchRow } from './dawn-list';

export function NotificationSettings() {
  const t = useT();
  const language = useLanguage();
  const on = useOfferPushes();
  const trial = useTrialWindow();
  const renewal = useReminderEnabled('renewal');
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [morning, setMorning] = useState(() => upcomingFirstStep());
  const [editing, setEditing] = useState(false);
  const schedule = useTimetable();
  const access = useReminderAccess();
  const selected = schedule && scheduledSession(schedule.moment, Date.now(), access);

  useEffect(() => {
    let live = true;
    const check = () => {
      setMorning(upcomingFirstStep());
      void notificationsAllowed().then((granted) => {
        if (live) setAllowed(granted);
      });
    };
    check();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') check();
    });
    return () => {
      live = false;
      subscription.remove();
    };
  }, []);

  const allow = async () => {
    if (await notificationsAskable()) {
      setAllowed(await requestNotificationAccess('settings'));
    } else {
      await Linking.openSettings().catch(() => undefined);
    }
  };

  return (
    <Section title={t('settings.notifications.title')}>
      {!stopped() && (editing ? (
        <NextQuestion after="settings" onDone={() => {
          setEditing(false);
          setMorning(upcomingFirstStep());
          void notificationsAllowed().then(setAllowed);
        }} />
      ) : (
        <ReplayMask>
          <Row
            icon={schedule ? situationIcon[schedule.moment] : Notification01Icon}
            trailingIcon={schedule && !selected ? LockKeyIcon : undefined}
            label={schedule ? momentLabel(t, schedule.moment, access.zones) : t('nextSession.question')}
            hint={schedule ? t('nextSession.summary', {
              days: schedule.days.map(day => weekday(day, language, 'short')).join(', '),
              time: wakeLabel(schedule.minutes, language),
              detail: selected ? formatProtocolDuration(t, selected.session.seconds) : t('quick.locked'),
            }) : undefined}
            onPress={() => setEditing(true)}
          />
        </ReplayMask>
      ))}
      {allowed === false && (
        <Row
          icon={Notification01Icon}
          label={t('onboarding.notify.turnOn')}
          hint={t('settings.notifications.blocked')}
          onPress={() => void allow()}
        />
      )}
      <ReminderRow
        kind="morning"
        label={t('settings.notifications.morning')}
        hint={morning == null
          ? t('settings.notifications.tomorrow')
          : t('settings.notifications.once', {
              date: new Intl.DateTimeFormat(language, { day: 'numeric', month: 'short' }).format(new Date(morning)),
            })}
        scheduled={morning != null}
        minutes={firstStepTimeOfDay()}
        onTime={(minutes) => {
          void setFirstStepTime(minutes).then(() => refresh());
          setMorning(upcomingFirstStep());
        }}
        onToggle={() => setMorning(upcomingFirstStep())}
      />
      {trial?.willRenew && trialReminderAt(trial.expiresAt) > Date.now() && (
        <SwitchRow
          icon={Notification01Icon}
          label={t('paymentCare.remind')}
          value={renewal}
          onChange={(enabled) => void setReminderEnabled('renewal', enabled)}
        />
      )}
      <SwitchRow
        icon={Megaphone01Icon}
        label={t('settings.notifications.offers')}
        value={on}
        onChange={(next) => {
          setOfferPushes(next);
          if (!next) {
            void cancelComebackPushes();
            void cancelNextDayPush();
            void cancelDayOneReminders();
            void cancelWinback();
          }
        }}
      />
    </Section>
  );
}

function ReminderRow({
  kind, label, hint, scheduled = true, minutes, onTime, onToggle,
}: {
  kind: Reminder;
  label: string;
  hint?: string;
  scheduled?: boolean;
  minutes: number;
  onTime: (minutes: number) => void;
  onToggle?: () => void;
}) {
  const language = useLanguage();
  const enabled = useReminderEnabled(kind) && scheduled;
  const time = wakeLabel(minutes, language);
  return (
    <Row
      label={label}
      hint={hint}
      accessory={
        <View style={styles.controls}>
          {enabled ? (
            <TimePicker minutes={minutes} onChange={(next) => { if (next !== minutes) onTime(next); }} />
          ) : (
            <Text style={styles.time}>{time}</Text>
          )}
          <Switch
            accessibilityLabel={label}
            accessibilityValue={{ text: time }}
            trackColor={{ true: colors.accent }}
            thumbColor="#FFFFFF"
            value={enabled}
            onValueChange={(next) => {
              void Haptics.selectionAsync();
              void setReminderEnabled(kind, next);
              onToggle?.();
            }}
          />
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  controls: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  time: { ...fonts.regular(17), color: colors.text2, fontVariant: ['tabular-nums'] },
});
