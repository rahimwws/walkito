import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { v3MaxScale, v3Palette, v3Pastels, v3Space, v3Type } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { celebrateRig, heartRig, idleRig } from '@/shared/ui/mascot';
import { V3Button } from '@/shared/ui/v3/button';
import { V3Display } from '@/shared/ui/v3/display';
import { V3MascotStage } from '@/shared/ui/v3/mascot-stage';
import { V3Body, useV3ScreenTint } from '@/shared/ui/v3/screen';

import { sampleResult } from '../../model/sample-care';
import type { V3StepProps } from '../step-props';

const HERO = 222;
/** Below this window height (an iPhone SE) the mascot is smaller. */
const SHORT_WINDOW = 740;

export function RewardStep({ answers, next, busy }: V3StepProps) {
  const t = useT();
  const { height } = useWindowDimensions();
  const result = sampleResult(answers);
  const done = result === 'done';
  const stopped = result === 'stopped';
  useV3ScreenTint('butter', { full: true });

  return (
    <V3Body
      masked
      contentStyle={styles.content}
      fadeTo={v3Pastels.butter}
      footer={<V3Button label={t('v3.chrome.next')} onPress={() => next()} loading={busy} />}>
      <View style={styles.hero}>
        <V3MascotStage
          rig={done ? celebrateRig : stopped ? heartRig : idleRig}
          state={done ? 'celebrate' : 'idle'}
          paused={!done}
          size={height < SHORT_WINDOW || stopped ? HERO * 0.75 : HERO}
          surface={v3Pastels.butter}
        />
      </View>
      <V3Display text={t(`sampleCare.${result}.title`)} align="center" />
      <Text style={styles.sub} maxFontSizeMultiplier={v3MaxScale.body}>
        {t(`sampleCare.${result}.body`)}
      </Text>
      {stopped && (
        <Text style={styles.sub} maxFontSizeMultiplier={v3MaxScale.body}>
          {t('restCare.safety')}
        </Text>
      )}
    </V3Body>
  );
}

const styles = StyleSheet.create({
  content: { justifyContent: 'center', gap: v3Space.lg },
  hero: { alignItems: 'center' },
  sub: { ...v3Type.body, color: v3Palette.ink, textAlign: 'center' },
});
