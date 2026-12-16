import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { colors, fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { MascotStill, celebrateRig, heartRig, idleRig } from '@/shared/ui/mascot';

import { sampleResult } from '../../model/sample-care';
import { Action, Interlude, text } from '../question';
import type { V3StepProps } from '../step-props';

export function RewardStep(page: V3StepProps) {
  const t = useT();
  const result = sampleResult(page.answers);
  const { height } = useWindowDimensions();
  const stopped = result === 'stopped';
  return (
    <Interlude footer={<Action label={t('v3.chrome.next')} onPress={() => page.next()} />}>
      <View style={s.stage}>
        <Svg style={s.glow} width="130%" height="175%">
          <Defs>
            <RadialGradient id="halo">
              <Stop offset={0} stopColor={colors.accentSoft} />
              <Stop offset={1} stopColor={colors.surface} />
            </RadialGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#halo)" />
        </Svg>
        <MascotStill
          rig={result === 'done' ? celebrateRig : stopped ? heartRig : idleRig}
          size={Math.min(242, height * 0.28)}
          surface={colors.surface}
        />
      </View>
      <Text style={[text.title, text.center, s.title]} accessibilityRole="header">
        {t(`v3.intake.result.${result}`)}
      </Text>
      {result !== 'done' && <Text style={s.note}>{t(`sampleCare.${result}.body`)}</Text>}
      {stopped && <Text style={s.note}>{t('restCare.safety')}</Text>}
    </Interlude>
  );
}

const s = StyleSheet.create({
  stage: { width: '100%', alignItems: 'center', justifyContent: 'center' },
  glow: { position: 'absolute' },
  title: { marginTop: 60 },
  note: { ...fonts.regular(19), lineHeight: 28, textAlign: 'center', color: colors.text2, marginTop: 16 },
});
