import { StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, Path, RadialGradient, Stop } from 'react-native-svg';

import { colors, fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { Wash } from '@/shared/ui/ref-kit';

import { firstAreaOf } from '../../model/pain-block';
import { Action, Interlude, text } from '../question';
import type { V3StepProps } from '../step-props';

export function ProofResearchStep(page: V3StepProps) {
  const t = useT();
  return (
    <Interlude
      back={page.back}
      backdrop={<Wash start={0.35} />}
      footer={<Action label={t('onboarding.cta.continue')} onPress={() => page.next()} />}>
      <View style={s.card}>
        <Text style={s.quote}>{t('v3.intake.review')}</Text>
        <Text style={s.author}>{t('v3.intake.author')}</Text>
        <Svg width={52} height={48} style={s.heart} viewBox="0 0 52 48">
          <Defs>
            <RadialGradient id="violet" cx="0.43" cy="0.26" r="0.8">
              <Stop offset={0} stopColor={colors.accentSoft} />
              <Stop offset={1} stopColor={colors.accent} />
            </RadialGradient>
          </Defs>
          <Path
            fill="url(#violet)"
            stroke={colors.accent}
            strokeWidth={1.5}
            d="M26 46C22 44 1 30 1 15C1 1 16 -3 26 9C36 -3 51 1 51 15C51 29 30 44 26 46Z"
          />
        </Svg>
      </View>
      <Text accessibilityRole="header" style={[text.title, text.center, s.title]}>
        {t(firstAreaOf(page.answers.pain) === 'heel' ? 'v3.intake.proof' : 'v3.intake.proofOther')}
      </Text>
    </Interlude>
  );
}

const s = StyleSheet.create({
  card: {
    width: '88%',
    maxWidth: 420,
    borderRadius: 16,
    borderCurve: 'continuous',
    backgroundColor: '#FFFCF6',
    padding: 16,
    gap: 6,
    transform: [{ rotate: '2deg' }],
  },
  quote: { ...fonts.regular(17), lineHeight: 24, color: '#201C32' },
  author: { ...fonts.regular(14), lineHeight: 18, color: '#625F70' },
  heart: { position: 'absolute', top: -38, right: 8, transform: [{ rotate: '-8deg' }] },
  title: { marginTop: 20, maxWidth: 325 },
});
