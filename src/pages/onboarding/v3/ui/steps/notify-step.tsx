import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { requestNotificationAccess } from '@/entities/notifications';
import { v3MaxScale, v3Palette, v3Space, v3Type } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { Mascot, reminderRig } from '@/shared/ui/mascot';
import { V3Button } from '@/shared/ui/v3/button';
import { V3Body } from '@/shared/ui/v3/screen';

import type { V3StepProps } from '../step-props';

const HERO = 180;

/**
 * The notification ask.
 *
 * iOS shows its dialog once per install, so the screen says what will be
 * sent before the button opens it. "Continue" and no "Not now": the first
 * press always opens the system dialog (the rule App Review applied to the
 * Health ask holds for every permission), and whatever is answered there the
 * flow carries on. What the notifications are for, offers included, is said
 * under the button before the system asks.
 *
 * PROVISIONAL placeholder.
 */
export function NotifyStep({ next }: V3StepProps) {
  const t = useT();
  const [asking, setAsking] = useState(false);

  const ask = async () => {
    if (asking) return;
    setAsking(true);
    await requestNotificationAccess();
    next();
    setAsking(false);
  };

  return (
    <V3Body
      title={t('onboarding.notify.ask')}
      subtitle={t('onboarding.notify.blurb')}
      footer={
        <>
          <V3Button label={t('onboarding.cta.continue')} onPress={() => void ask()} loading={asking} />
          <Text style={styles.consent} maxFontSizeMultiplier={v3MaxScale.button}>
            {t('onboarding.notify.consent')}
          </Text>
        </>
      }>
      <View style={styles.hero}>
        <Mascot rig={reminderRig} size={HERO} surface={v3Palette.page} />
      </View>
    </V3Body>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', marginTop: v3Space.xl },
  consent: { ...v3Type.caption, color: v3Palette.inkMuted, textAlign: 'center' },
});
