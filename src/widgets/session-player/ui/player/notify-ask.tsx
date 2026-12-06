import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  notificationsAskable,
  refresh as refreshNotifications,
  requestNotificationAccess,
  scheduleFirstStep,
  wakeLabel,
  wakeMinutes,
} from '@/entities/notifications';
import { remindPendingTrialEnd } from '@/features/home-offer';
import { fonts } from '@/shared/config';
import { track } from '@/shared/lib/analytics';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { FluentIcon } from '@/shared/ui/fluent-icon';

import { Capsule, TextButton, cardStyle, ink } from './kit';

type Props = {
  /** The Day 1 done screen is up. */
  visible: boolean;
  /** The development preview: nothing is asked of the system. */
  preview?: boolean;
};

/**
 * The first session's ask for notifications, in its own words: tomorrow at
 * her wake time, two minutes in bed, "Remind you?" ("Remind me" opens the
 * system's dialog, "Not now" asks nothing). Shown once, only where the system
 * can still be asked: a granted or refused answer from before leaves nothing
 * to ask, and the card is not drawn. The existing asks stay as the fallback.
 */
export function NotifyAsk({ visible, preview = false }: Props) {
  const t = useT();
  const language = useLanguage();
  const [state, setState] = useState<'checking' | 'ask' | 'asking' | 'granted' | 'passed' | 'none'>('checking');

  useEffect(() => {
    if (!visible) return undefined;
    let live = true;
    void (preview ? Promise.resolve(true) : notificationsAskable()).then((askable) => {
      if (!live) return;
      setState(askable ? 'ask' : 'none');
      if (askable) track('notif_ask_day1_shown');
    });
    return () => {
      live = false;
    };
  }, [visible, preview]);

  if (state === 'checking' || state === 'none') return null;

  const answer = async (yes: boolean) => {
    if (state === 'asking') return;
    if (!yes) {
      track('notif_ask_day1_answered', { granted: false });
      setState('passed');
      return;
    }
    setState('asking');
    const granted = preview ? true : await requestNotificationAccess();
    track('notif_ask_day1_answered', { granted });
    if (granted && !preview) {
      void scheduleFirstStep(wakeMinutes());
      void refreshNotifications();
      void remindPendingTrialEnd();
    }
    setState(granted ? 'granted' : 'passed');
  };

  const time = wakeLabel(wakeMinutes(), language);
  const answered = state === 'granted' || state === 'passed';

  return (
    <View style={[styles.card, styles.root]}>
      <View style={styles.head}>
        <View style={styles.icon}>
          <FluentIcon name="morning" size={34} />
        </View>
        <View style={styles.text}>
          <Text style={styles.title} accessibilityRole="header">
            {t('sessionDone.ask.title', { time })}
          </Text>
          <Text style={styles.body} accessibilityLiveRegion="polite">
            {state === 'granted'
              ? t('sessionDone.ask.granted')
              : state === 'passed'
                ? t('sessionDone.ask.passed')
                : t('sessionDone.ask.body')}
          </Text>
        </View>
      </View>
      {!answered && (
        <View style={styles.actions}>
          <Capsule label={t('sessionDone.ask.yes')} onPress={() => void answer(true)} disabled={state === 'asking'} />
          <TextButton label={t('sessionDone.ask.no')} onPress={() => void answer(false)} disabled={state === 'asking'} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: cardStyle,
  root: { padding: 20, gap: 16 },
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: 14 },
  icon: { width: 52, height: 52, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 6 },
  title: { ...fonts.bold(19), color: ink.text },
  body: { ...fonts.regular(17), color: ink.grey },
  actions: { gap: 4, alignItems: 'stretch' },
});
