import { useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { requestNotificationAccess, wakeLabel } from '@/entities/notifications';
import { v3MaxScale, v3Palette, v3Pastels, v3Space, v3Type } from '@/shared/config';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { reminderRig } from '@/shared/ui/mascot';
import { V3Banner } from '@/shared/ui/v3/banner';
import { V3Button } from '@/shared/ui/v3/button';
import { V3Display } from '@/shared/ui/v3/display';
import { V3MascotStage } from '@/shared/ui/v3/mascot-stage';
import { V3Body, useV3ScreenTint } from '@/shared/ui/v3/screen';

import { wakeOf } from '../../../model/story';
import { queueNotifyToast } from '../../model/notify-toast';
import type { V3StepProps } from '../step-props';

const HERO = 218;
/** Below this window height (an iPhone SE) the mascot is smaller. */
const SHORT_WINDOW = 740;
const BANNER_DELAY_MS = 200;

/**
 * The notification ask (spec C20): the reminder itself, as it will arrive
 * tomorrow with her time on it, and then the system's question.
 *
 * "Remind me" opens the system dialog through `requestNotificationAccess`,
 * the one place the classic flow asks too (which tracks
 * `notifications_answered`), and goes on whatever is answered; the answer is
 * said once in a toast on the next screen. "Not now" goes on without asking,
 * so the question can still be asked later. The engine steps over this
 * screen for somebody the system has already been asked.
 */
export function NotifyStep({ answers, next }: V3StepProps) {
  const t = useT();
  const language = useLanguage();
  const { height } = useWindowDimensions();
  const [asking, setAsking] = useState(false);
  const time = wakeLabel(wakeOf(answers), language);
  useV3ScreenTint('mint', { full: true });

  const ask = async () => {
    if (asking) return;
    setAsking(true);
    const granted = await requestNotificationAccess('onboarding');
    queueNotifyToast(granted ? 'granted' : 'declined');
    next();
    setAsking(false);
  };

  return (
    <V3Body
      fadeTo={v3Pastels.mint}
      footer={
        <>
          <V3Button label={t('v3.notify.cta')} onPress={() => void ask()} loading={asking} haptic="light" />
          <V3Button label={t('v3.notify.notNow')} variant="ghost" onPress={() => next()} disabled={asking} />
        </>
      }>
      <V3Display text={t('v3.notify.title', { time })} />
      <V3Banner title={t('story.notify.title')} time={time} body={t('story.notify.body')} delay={BANNER_DELAY_MS} style={styles.banner} />
      <View style={styles.hero}>
        <V3MascotStage rig={reminderRig} size={height < SHORT_WINDOW ? HERO * 0.75 : HERO} surface={v3Pastels.mint} />
      </View>
      <Text style={styles.consent} maxFontSizeMultiplier={v3MaxScale.body}>
        {t('onboarding.notify.consent')}
      </Text>
    </V3Body>
  );
}

const styles = StyleSheet.create({
  banner: { marginTop: v3Space.md, marginBottom: v3Space.lg },
  hero: { alignItems: 'center' },
  consent: { ...v3Type.caption, color: v3Palette.inkMuted, textAlign: 'center', paddingHorizontal: v3Space.md },
});
