import { StyleSheet, Text, View } from 'react-native';

import { v3MaxScale, v3Palette, v3Space, v3Type } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { Mascot, waveRig } from '@/shared/ui/mascot';
import { V3Button } from '@/shared/ui/v3/button';
import { V3Body } from '@/shared/ui/v3/screen';

import type { V3StepProps } from '../step-props';

const HERO = 200;

/**
 * The first screen. Its button is the first tap of a first launch: the
 * engine asks App Tracking Transparency on the way out, with the system
 * sheet alone, so nothing here may stand in front of that sheet or offer
 * anything for the answer.
 *
 * PROVISIONAL placeholder.
 */
export function WelcomeStep({ next }: V3StepProps) {
  const t = useT();
  return (
    <V3Body contentStyle={styles.content} footer={<V3Button label={t('v3.welcome.cta')} onPress={() => next()} />}>
      <View style={styles.hero}>
        <Mascot rig={waveRig} size={HERO} surface={v3Palette.page} />
      </View>
      <Text accessibilityRole="header" style={styles.title} maxFontSizeMultiplier={v3MaxScale.title}>
        {t('v3.welcome.title')}
      </Text>
      <Text style={styles.body} maxFontSizeMultiplier={v3MaxScale.body}>
        {t('v3.welcome.body')}
      </Text>
    </V3Body>
  );
}

const styles = StyleSheet.create({
  content: { justifyContent: 'center', gap: v3Space.lg },
  hero: { alignItems: 'center', marginBottom: v3Space.lg },
  title: { ...v3Type.display, color: v3Palette.ink, textAlign: 'center' },
  body: { ...v3Type.body, color: v3Palette.inkMuted, textAlign: 'center' },
});
