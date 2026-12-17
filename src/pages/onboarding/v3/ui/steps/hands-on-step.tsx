import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { MovementCover } from '@/shared/ui/workout';
import { ReplayMask } from '@/shared/ui/replay-mask';

import { sampleResult } from '../../model/sample-care';
import type { V3StepProps } from '../step-props';
import { RewardStep } from './reward-step';

export function HandsOnStep(page: V3StepProps) {
  if (sampleResult(page.answers) === 'stopped') {
    return <RewardStep {...page} next={() => page.next({ 'hands-on': ['later'] })} />;
  }
  const answer = page.answers.side;
  return <Invitation side={Array.isArray(answer) ? answer[0] : answer}
    start={() => page.next({ 'hands-on': ['yes'] })} skip={() => page.next({ 'hands-on': ['later'] })} />;
}

export function Invitation({ start, skip, side }: { start: () => void; skip: () => void; side?: unknown }) {
  const t = useT();
  const { top, bottom } = useSafeAreaInsets();
  return (
    <ReplayMask style={s.screen}>
      <MovementCover id="fascia_stretch" full />
      <ScrollView contentContainerStyle={[s.body, { paddingTop: top + 2, paddingBottom: Math.max(bottom, 16) }]}
        showsVerticalScrollIndicator={false}>
        <Pressable style={s.skip} accessibilityRole="button" onPress={skip}>
          <Text style={s.label}>{t('onboarding.cta.skip')}</Text>
        </Pressable>
        <Text style={s.title} accessibilityRole="header">{t('sampleCare.stretch')}</Text>
        <Text style={s.label}>{t('v3.intake.meta')}</Text>
        <Text style={s.label}>{side === 'left' || side === 'right' ? t(`player.side.foot.${side}`) : t('v3.intake.either')}</Text>
        <View style={s.space} />
        <View style={s.summary}>
          <Text style={s.label}>{t('v3.intake.prep')}</Text>
          <Text style={s.label}>{t('sampleCare.caution')}</Text>
          <Text style={s.label}>{t('sampleCare.optional')}</Text>
        </View>
        <Pressable accessibilityRole="button" style={({ pressed }) => [s.start, pressed && s.pressed]} onPress={start}>
          <Text style={s.cta}>{t('v3.move.cta')}</Text>
        </Pressable>
      </ScrollView>
    </ReplayMask>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1 },
  body: { flexGrow: 1, gap: 12, paddingHorizontal: 16 },
  skip: { alignSelf: 'flex-end', minHeight: 44, justifyContent: 'center' },
  title: { ...fonts.display(32, -1.2), color: '#FFF' },
  label: { ...fonts.regular(17, -0.3), color: '#FFF', lineHeight: 23 },
  space: { flex: 1, minHeight: 180 },
  summary: { gap: 8, backgroundColor: '#171718AF', padding: 16, borderRadius: 22 },
  start: { minHeight: 52, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFF', borderRadius: 27 },
  cta: { ...fonts.medium(18, -0.4), color: '#171718' },
  pressed: { opacity: 0.7 },
});
