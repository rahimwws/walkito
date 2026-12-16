import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { colors, fonts, stepsFor, themes } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { SIDE, SkipLink, SlabButton, Wash } from '@/shared/ui/ref-kit';
import { ReplayMask } from '@/shared/ui/replay-mask';

import { sampleResult } from '../../model/sample-care';
import type { V3StepProps } from '../step-props';
import { RewardStep } from './reward-step';

export function HandsOnStep(page: V3StepProps) {
  if (sampleResult(page.answers) === 'stopped') {
    return <RewardStep {...page} next={() => page.next({ 'hands-on': ['later'] })} />;
  }
  return <Invitation start={() => page.next({ 'hands-on': ['yes'] })} skip={() => page.next({ 'hands-on': ['later'] })} />;
}

export function Invitation({ start, skip }: { start: () => void; skip: () => void }) {
  const t = useT();
  const { top, bottom } = useSafeAreaInsets();
  const picture = stepsFor('fascia_stretch')?.[0].image;
  return (
    <ReplayMask style={s.screen}>
      <Wash start={0.35} />
      <ScrollView
        contentContainerStyle={[s.screenBody, { paddingTop: top + 2, paddingBottom: Math.max(bottom, 16) }]}
        showsVerticalScrollIndicator={false}>
        <SkipLink label={t('onboarding.cta.skip')} onPress={skip} />
        <View style={s.card}>
          <Pressable style={s.art} onPress={start} accessible={false}>
            {picture && <Image source={picture} resizeMode="cover" style={s.image} fadeDuration={0} />}
            <Svg style={s.arc} width="100%" height={15} viewBox="0 0 100 15" preserveAspectRatio="none">
              <Path d="M0 15L0 14Q50 -14 100 14L100 15Z" fill={colors.surface} />
            </Svg>
          </Pressable>
          <Text style={s.title} accessibilityRole="header">
            {t('sampleCare.stretch')}
          </Text>
          <Text style={s.meta}>{t('v3.intake.meta')}</Text>
          <Text style={s.prep}>{t('v3.intake.prep')}</Text>
          <SlabButton label={t('v3.move.cta')} onPress={start} style={s.start} />
          <Text style={s.caution}>{t('sampleCare.caution')}</Text>
          <Pressable style={s.play} onPress={start} accessible={false}>
            <Svg width={22} height={24} viewBox="0 0 22 24">
              <Path
                d="M3 2.6 C3 1.1 4.6 0.2 5.9 1 L20 10.3 C21.2 11.1 21.2 12.9 20 13.7 L5.9 23 C4.6 23.8 3 22.9 3 21.4 Z"
                fill={themes.light.colors.surface}
              />
            </Svg>
          </Pressable>
        </View>
        <View style={s.space} />
        <View style={s.bubble}>
          <Text style={s.bubbleText}>{t('sampleCare.optional')}</Text>
        </View>
      </ScrollView>
    </ReplayMask>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1 },
  screenBody: { flexGrow: 1 },
  card: {
    marginHorizontal: SIDE + 1,
    marginTop: 11,
    borderRadius: 22,
    borderCurve: 'continuous',
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  art: { height: 178, backgroundColor: colors.surface2 },
  image: { width: '100%', height: 178 },
  arc: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  play: {
    position: 'absolute',
    top: 137,
    alignSelf: 'center',
    width: 52,
    height: 52,
    borderRadius: 16,
    borderCurve: 'continuous',
    backgroundColor: colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: { ...fonts.semibold(19), lineHeight: 24, textAlign: 'center', color: colors.text, marginTop: 22, marginHorizontal: SIDE },
  meta: { ...fonts.regular(14), lineHeight: 18, textAlign: 'center', color: colors.text2, marginTop: 6 },
  prep: { ...fonts.regular(14), lineHeight: 18, textAlign: 'center', color: colors.text2, marginHorizontal: SIDE, marginTop: 6 },
  start: { marginHorizontal: SIDE, marginTop: 16 },
  caution: { ...fonts.regular(15), lineHeight: 20, textAlign: 'center', color: colors.text2, marginVertical: 14 },
  space: { flexGrow: 1, minHeight: 20 },
  bubble: {
    marginHorizontal: 24,
    borderRadius: 20,
    borderCurve: 'continuous',
    backgroundColor: colors.surface,
    paddingHorizontal: 13,
    paddingVertical: 12,
  },
  bubbleText: { ...fonts.regular(18), lineHeight: 24, color: colors.text },
});
