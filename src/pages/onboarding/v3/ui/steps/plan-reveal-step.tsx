import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { todayKey } from '@/entities/program';
import { colors, fonts, parts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { heartRig, MascotStill, waveRig } from '@/shared/ui/mascot';
import { BackSquare, SIDE, Wash } from '@/shared/ui/ref-kit';
import { ReplayMask } from '@/shared/ui/replay-mask';

import { openingCareOf } from '../../model/opening-care';
import { Arc, scaleLabels } from '../arc';
import { Action, text } from '../question';
import type { V3StepProps } from '../step-props';
import { yourPlan } from './your-plan';

export function PlanRevealStep(page: V3StepProps) {
  const { answers, next, busy, canContinue } = page;
  const t = useT();
  const { height } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const plan = yourPlan(answers, todayKey());
  const { score } = openingCareOf(answers);
  const size = Math.min(height * 0.27, 236);
  const title = plan.place && score != null ? t('v3.intake.today', { place: t(plan.place), score }) : t('v3.intake.proofOther');
  return (
    <ReplayMask style={s.screen}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={[s.hero, { paddingTop: top + 4 }]}>
          <Wash top from={0.85} />
          <BackSquare onPress={page.back} />
          {score != null && (
            <View style={s.scale}>
              <Arc labels={scaleLabels} selected={score} />
            </View>
          )}
          <View style={[s.mascot, { height: size * 0.74, marginTop: score == null ? 70 : -24 }]}>
            <MascotStill rig={plan.rest ? heartRig : waveRig} size={size} surface={colors.surface} />
          </View>
          <Svg style={s.arc} width="100%" height={20} viewBox="0 0 393 20" preserveAspectRatio="none">
            <Path d="M0 20L0 19Q196 -17 393 19L393 20Z" fill={colors.surface} />
          </Svg>
        </View>
        <View style={s.body}>
          <Text style={text.title} accessibilityRole="header" maxFontSizeMultiplier={1.3}>
            {title}
          </Text>
          {plan.goal && (
            <View style={s.chip}>
              <Text style={s.label}>{plan.goal.label(t)}</Text>
            </View>
          )}
          <Text style={text.body}>
            {plan.rest ? t(plan.today) : t('v3.intake.choose')}
          </Text>
          {plan.rest && <Text style={text.body}>{t('gentleCare.safety')}</Text>}
        </View>
      </ScrollView>
      <View style={[s.footer, { paddingBottom: Math.max(bottom, 16) }]}>
        <Action label={t('yourPlanCare.options')} onPress={() => next()} busy={busy} disabled={!canContinue} />
      </View>
    </ReplayMask>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1 },
  hero: { paddingHorizontal: SIDE },
  scale: { marginTop: 20 },
  mascot: { alignItems: 'center', overflow: 'hidden' },
  arc: { position: 'absolute', bottom: -1, left: 0, right: 0 },
  body: { paddingHorizontal: SIDE, paddingVertical: 20, gap: 12 },
  chip: { backgroundColor: parts.heel.soft, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, alignSelf: 'flex-start' },
  label: { ...fonts.medium(15), lineHeight: 20, color: colors.warn },
  footer: { paddingHorizontal: SIDE, paddingTop: 16, backgroundColor: colors.surface, boxShadow: '0 -2px 8px rgba(31,27,46,0.05)' },
});
