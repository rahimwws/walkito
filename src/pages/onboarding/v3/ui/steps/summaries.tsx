import { useEffect, useRef, type ReactNode } from 'react';
import { ActivityIndicator, Alert, Image, Linking, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { todayKey } from '@/entities/program';
import { fonts, ROUTINE_STILLS } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { ReplayMask } from '@/shared/ui/replay-mask';
import { MovementCover } from '@/shared/ui/workout';

import { BUILD_MS } from '../../model/building';
import { openingCareOf } from '../../model/opening-care';
import { placeKey } from '../../model/pain-block';
import { PLAN_NAME_KEYS, revealOf } from '../../model/reveal';
import { sampleResult } from '../../model/sample-care';
import { aqua, Header, Link, paper, Photo, sheet, WhiteAction } from '../question';
import type { V3StepProps } from '../step-props';
import { yourPlan } from './your-plan';

type ResultProps = {
  page: V3StepProps;
  heading: string;
  image: ReactNode;
  eyebrow: string;
  title: string;
  children: ReactNode;
  action: string;
  onPress?: () => void;
  secondary?: ReactNode;
};

export function Result({ page, heading, image, eyebrow, title, children, action, onPress, secondary }: ResultProps) {
  const { top, bottom } = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  return (
    <ReplayMask style={[sheet.fill, { paddingTop: top }]}>
      <Header page={page} title={heading} />
      <ScrollView contentContainerStyle={s.content}>
        <View style={[s.image, { height: Math.max(260, height * 0.47) }]}>{image}</View>
        <View style={[s.card, { marginTop: -height * 0.14 }]}>
          <Text style={s.eyebrow}>{eyebrow}</Text>
          <Text accessibilityRole="header" style={s.title}>{title}</Text>
          {children}
        </View>
      </ScrollView>
      <View style={[s.actions, { paddingBottom: bottom + 10 }]}>
        <WhiteAction label={action} onPress={onPress ?? (() => page.next())} disabled={page.busy} />
        {secondary}
      </View>
    </ReplayMask>
  );
}

export function StartingPointStep(page: V3StepProps) {
  const t = useT();
  const place = placeKey(page.answers);
  const { score } = openingCareOf(page.answers);
  return (
    <Result page={page} heading={t('v3.start.title').replace(/[\[\]]/g, '')}
      image={<Image source={ROUTINE_STILLS.first_steps} style={s.cover} accessible={false} />}
      eyebrow={t('v3.card.where')} title={place ? t(place) : t('v3.card.noPain')} action={t('v3.chrome.next')}>
      {score != null && <Text style={sheet.copy}>{t('v3.morning.a11y', { score })}</Text>}
      {score != null && <Text style={s.detail}>{t('yourPlanCare.review')}</Text>}
    </Result>
  );
}

export function ProofResearchStep(page: V3StepProps) {
  const t = useT();
  const open = () => void Linking.openURL('https://pubmed.ncbi.nlm.nih.gov/25145882/').catch(() => Alert.alert(t('planAnswers.unavailable')));
  return (
    <Result page={page} heading={t('planAnswers.why').replace(/[\[\]]/g, '')}
      image={<MovementCover id="heel_raise_towel" full />}
      eyebrow={t('v3.proof.source')} title={t('v3.intake.proofOther')} action={t('v3.proof.cta')}
      secondary={<Link label={t('planAnswers.source')} onPress={open} />}>
      <Text style={s.detail}>{t('planAnswers.study')}</Text>
    </Result>
  );
}

export function RewardStep(page: V3StepProps) {
  const t = useT();
  const result = sampleResult(page.answers);
  const title = result === 'done' ? t('v3.reward.title') : result === 'skipped' ? t('v3.reward.titleChecks') : t(`sampleCare.${result}.title`);
  return (
    <Photo page={page} title={title.replace(/[\[\]]/g, '')}
      subtitle={result === 'done' ? undefined : t(`sampleCare.${result}.body`)}
      footer={<WhiteAction label={t('v3.reward.cta')} onPress={() => page.next()} />} />
  );
}

export function BuildingStep({ next }: V3StepProps) {
  const t = useT();
  const advance = useRef(next);
  advance.current = next;
  useEffect(() => {
    const timer = setTimeout(() => advance.current(), BUILD_MS);
    return () => clearTimeout(timer);
  }, []);
  return (
    <View style={s.loading}>
      <ActivityIndicator size="large" color={aqua} />
      <Text style={s.title}>{t('v3.building.title')}</Text>
    </View>
  );
}

export function PlanRevealStep(page: V3StepProps) {
  const t = useT();
  const plan = yourPlan(page.answers, todayKey());
  const reveal = revealOf(page.answers);
  const rhythm = t('v3.card.rhythmValue', {
    days: t('v3.reveal.statDays', { count: reveal.days }).replace(/[\[\]]/g, ''),
    minutes: t('v3.reveal.statMinutes', { count: reveal.minutes }).replace(/[\[\]]/g, ''),
  });
  return (
    <Result page={page} heading={t('v3.reveal.eyebrow')} image={<Image source={ROUTINE_STILLS.at_work} style={s.cover} accessible={false} />}
      eyebrow={t('v3.reveal.cardTitle')} title={t(PLAN_NAME_KEYS[reveal.kind])} action={t('yourPlanCare.options')}>
      {plan.goal && <Text style={sheet.copy}>{plan.goal.label(t)}</Text>}
      <Text style={s.detail}>{plan.rest ? t(plan.today) : t('yourPlanCare.week', { rhythm })}</Text>
      <Text style={s.detail}>{t(plan.rest ? 'gentleCare.safety' : 'v3.intake.choose')}</Text>
    </Result>
  );
}

const s = StyleSheet.create({
  content: { flexGrow: 1, paddingTop: 10, paddingBottom: 20 },
  image: { overflow: 'hidden', backgroundColor: '#E6E3E1' },
  cover: { width: '100%', height: '100%' },
  card: { marginHorizontal: 32, paddingBottom: 26, backgroundColor: paper, borderColor: '#FFF2', borderWidth: 1, gap: 14 },
  eyebrow: { ...fonts.semibold(17, 0.4), textAlign: 'center', textTransform: 'uppercase', color: aqua, backgroundColor: '#070708', padding: 8 },
  title: { ...fonts.bold(23, -0.4), textAlign: 'center', color: '#FFF', paddingHorizontal: 14, marginTop: 8 },
  detail: { ...fonts.regular(17), lineHeight: 23, color: '#E2E2E3', textAlign: 'center', paddingHorizontal: 18 },
  actions: { paddingTop: 10, gap: 4, marginHorizontal: 38 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 24 },
});
