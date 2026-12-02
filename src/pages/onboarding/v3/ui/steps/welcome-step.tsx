import { StyleSheet, View } from 'react-native';

import { v3Palette, v3Size, v3Space } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { Mascot, waveRig } from '@/shared/ui/mascot';
import { V3Button } from '@/shared/ui/v3/button';
import { V3Display } from '@/shared/ui/v3/display';
import { V3Body } from '@/shared/ui/v3/screen';

import type { V3StepProps } from '../step-props';

/**
 * Screen `welcome`: group A. The first screen. Its button is the first tap of
 * a first launch: the engine asks App Tracking Transparency on the way out,
 * with the system sheet alone, so nothing here may stand in front of that
 * sheet or offer anything for the answer. A placeholder body; the group A
 * implementer owns this file and replaces it (spec C01).
 */
export function WelcomeStep({ next }: V3StepProps) {
  const t = useT();
  return (
    <V3Body contentStyle={styles.content} footer={<V3Button label={t('v3.welcome.cta')} onPress={() => next()} />}>
      <View style={styles.hero}>
        <Mascot rig={waveRig} size={v3Size.mascotHero} surface={v3Palette.page} />
      </View>
      <V3Display text={t('v3.welcome.title')} align="center" />
    </V3Body>
  );
}

const styles = StyleSheet.create({
  content: { justifyContent: 'center', gap: v3Space.lg },
  hero: { alignItems: 'center', marginBottom: v3Space.lg },
});
