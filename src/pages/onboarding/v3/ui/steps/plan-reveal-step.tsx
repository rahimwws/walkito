import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { todayKey } from '@/entities/program';
import { colors, fonts, parts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { SIDE } from '@/shared/ui/ref-kit';
import ArrowLeft01Icon from '@hugeicons/core-free-icons/ArrowLeft01Icon';
import { CircleButton } from '@/shared/ui/workout';
import { ReplayMask } from '@/shared/ui/replay-mask';

import { openingCareOf } from '../../model/opening-care';
import { Arc, scaleLabels } from '../arc';
import { Action, text } from '../question';
import type { V3StepProps } from '../step-props';
import { yourPlan } from './your-plan';

export function PlanRevealStep(page: V3StepProps) {
  const { answers, next, busy, canContinue } = page;
  const t = useT();
  const { top, bottom } = useSafeAreaInsets();
  const plan = yourPlan(answers, todayKey());
  const { score } = openingCareOf(answers);
  const title = plan.place && score != null ? t('v3.intake.today', { place: t(plan.place), score }) : t('v3.intake.proofOther');
  return (
    <ReplayMask style={s.screen}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={[s.hero, { paddingTop: top + 4 }]}>
          <CircleButton icon={ArrowLeft01Icon} label={t('common.back')} onPress={page.back} />
          {score != null && (
            <View style={s.scale}>
              <Arc labels={scaleLabels} selected={score} />
            </View>
          )}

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
  body: { paddingHorizontal: SIDE, paddingVertical: 40, gap: 20 },
  chip: { backgroundColor: parts.heel.soft, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, alignSelf: 'flex-start' },
  label: { ...fonts.medium(17), lineHeight: 20, color: colors.warn },
  footer: { paddingHorizontal: SIDE, paddingTop: 16, backgroundColor: colors.surface },
});
