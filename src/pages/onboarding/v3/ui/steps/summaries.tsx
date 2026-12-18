import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import ArrowUpRight01Icon from '@hugeicons/core-free-icons/ArrowUpRight01Icon';
import Shield01Icon from '@hugeicons/core-free-icons/Shield01Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, BackHandler, Linking, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ZONE_LABEL_KEYS } from '@/entities/leg-zone';
import { IN_SESSION_STOP_PAIN } from '@/entities/program';
import { Action as SheetAction, handOffResult, movementPause, SessionPreview, Sheet } from '@/features/onboarding-offer';
import { fonts } from '@/shared/config';
import { useT, type Key } from '@/shared/lib/i18n';
import { ReplayMask } from '@/shared/ui/replay-mask';

import { zonesIn } from '../../../model/pain-areas';
import { listOf } from '../../model/flow';
import { freePreview } from '../../model/free-preview';
import { homeZones } from '../../model/full-intake';
import { pauseMovement } from '../../model/intake-screens';
import { outcomeOf } from '../../model/outcome';
import { description, FootArt, MapCard, mapLabel, MapSheet, pauseReason } from '../foot-map';
import { Action, aqua, Landmark, Question, sheet, WhiteAction } from '../question';
import type { V3StepProps } from '../step-props';
import { Example } from './first-light-example';

export function StartingPointStep(page: V3StepProps) {
  const t = useT();
  const { intake } = outcomeOf(page.answers);
  const zones = zonesIn(page.answers.pain);
  const score = intake.morningPain;
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.75, Math.max(178, height - 579), 320);
  return (
    <Question page={page} display title={t('firstLight.map')} subtitle={mapLabel(t, { intake, zones })}
      contentStyle={s.inside} footer={<Action label={t('v3.chrome.next')} onPress={() => page.next()} />}>
      <View style={[sheet.plate, { width: '96%', height: size }]}>
        <FootArt height={size * 0.96} zones={zones} mirror={intake.side === 'right'} />
      </View>
      <View style={[s.spread, !!zones.length && s.rule]}>
        <Text style={s.header}>{t(zones.length ? 'firstLight.morning' : 'firstLight.start')}</Text>
        {!!zones.length && score != null && <Text style={s.score}>{score}/10</Text>}
      </View>
      <Text style={sheet.hint}>{score != null && score >= IN_SESSION_STOP_PAIN ? t('firstLight.check') : description(t, zones[0])}</Text>
    </Question>
  );
}

const proof: Record<string, Key> = {
  insoles: 'firstLight.insoles', stretching: 'firstLight.stretching', shoes: 'firstLight.shoes',
  rest: 'firstLight.rest', physio: 'firstLight.physio',
};

export function ProofResearchStep(page: V3StepProps) {
  const t = useT();
  const { height } = useWindowDimensions();
  const size = Math.min(334, Math.max(184, height - 540));
  const [study, setStudy] = useState(false);
  const paused = pauseMovement(page.answers) || page.answers.motionStopped === 'yes';
  const first = listOf(page.answers.tried)[0];
  const open = () => void Linking.openURL('https://pubmed.ncbi.nlm.nih.gov/25145882/').catch(() => Alert.alert(t('planAnswers.unavailable')));
  return (
    <Question page={page} display title={t(paused ? 'firstLight.first' : 'firstLight.strength')} contentStyle={s.research}
      leading={<View style={s.hero}><Landmark name={paused ? 'morning' : 'raise'} height={size} panel /></View>}
      footer={<>
        <Pressable style={[s.link, s.study]} accessibilityRole="button" onPress={() => setStudy(true)}>
          <Text style={s.anchor}>{t('firstLight.study')}</Text>
          <HugeiconsIcon icon={ArrowUpRight01Icon} size={18} color="#FFF" />
        </Pressable>
        <Action label={t('firstLight.continue')} onPress={() => page.next()} />
      </>}>
      <Text style={sheet.copy}>{t(paused ? 'firstLight.noExercise' : proof[first] ?? 'firstLight.small')}</Text>
      <Text style={sheet.hint}>{t(paused ? 'firstLight.advice' : 'firstLight.evidence')}</Text>
      {study && (
        <Sheet title={t('firstLight.why')} onClose={() => setStudy(false)}>
          <Text style={s.citation}>{t('firstLight.citation')}</Text>
          <SheetAction label={t('firstLight.website')} arrow onPress={open} />
        </Sheet>
      )}
    </Question>
  );
}

export function BuildingStep({ next, answers }: V3StepProps) {
  const t = useT();
  const zone = zonesIn(answers.pain)[0];
  useEffect(() => {
    const frame = requestAnimationFrame(() => next());
    return () => cancelAnimationFrame(frame);
  }, [next]);
  return (
    <ReplayMask style={s.loading}>
      <ActivityIndicator size="large" color={aqua} />
      <Text style={s.header}>{t('firstLight.finishing')}</Text>
      <Text style={sheet.hint}>{zone ? t(ZONE_LABEL_KEYS[zone]) : t('firstLight.none')}</Text>
    </ReplayMask>
  );
}

function resultOf(answers: V3StepProps['answers']) {
  const { intake: saved, name, story, settings } = outcomeOf(answers);
  const intake = {
    ...saved,
    toe: listOf(answers.toe)[0],
    bunion: listOf(answers.bunion)[0],
    motionStopped: answers.motionStopped === 'yes',
  };
  const paused = movementPause(intake);
  return {
    intake, paused, first: name.split(/\s+/)[0], goals: story.goals, moved: story.moved,
    zones: zonesIn(answers.pain), ball: listOf(answers.equipment).includes('ball'),
    session: !paused && freePreview(homeZones(answers), settings.equipmentMissing),
  };
}

type Summary = ReturnType<typeof resultOf>;

function Review({ summary, resume }: { summary: Summary; resume: () => void }) {
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { resume(); return true; });
    return () => sub.remove();
  }, [resume]);
  return (
    <View style={sheet.screen}>
      <Stack.Screen options={{ statusBarStyle: 'light' }} />
      <StatusBar style="light" />
      <Result summary={summary} next={resume} review />
    </View>
  );
}

export function PlanRevealStep({ answers, busy, next }: V3StepProps) {
  const summary = resultOf(answers);
  const proceed = () => {
    handOffResult((resume) => <Review summary={summary} resume={resume} />);
    next();
  };
  return <Result summary={summary} next={proceed} busy={busy} />;
}

function Result({ summary, busy, next, review }: { summary: Summary; busy?: boolean; next: () => void; review?: boolean }) {
  const t = useT();
  const { top, bottom } = useSafeAreaInsets();
  const { intake, paused, first, goals, moved, zones, ball, session } = summary;
  const [area, select] = useState(0);
  const [open, show] = useState<'map' | 'preview' | null>(null);
  const close = () => show(null);
  const zone = zones[area];
  const multiple = zones.length > 1;
  const title = first && first.length < 9 && !first.includes('@') ? t('firstLight.personal', { name: first }) : t('firstLight.map');
  return (
    <ReplayMask style={[sheet.fill, { paddingTop: top + (review ? 8 : 48) }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.reveal}>
        <Text style={s.mapTitle} accessibilityRole="header">{title}</Text>
        <MapCard intake={intake} zones={zone ? [zone] : []} onPress={() => show('map')} multiple={multiple} />
        {multiple && (
          <View style={s.zones}>
            {zones.map((id, index) => (
              <Pressable key={id} accessibilityRole="tab" accessibilityState={{ selected: area === index }}
                style={[s.tab, index === area && s.current]} onPress={() => select(index)}>
                <Text style={[s.area, area === index && s.active]}>{t(ZONE_LABEL_KEYS[id])}</Text>
              </Pressable>
            ))}
          </View>
        )}
        {paused ? (
          <View style={s.hold}>
            <HugeiconsIcon icon={Shield01Icon} size={42} color={aqua} />
            <Text style={s.mapTitle}>{t('firstLight.pause')}</Text>
            <Text style={sheet.copy}>{pauseReason(t, intake)}</Text>
            <Text style={sheet.hint}>{t('firstLight.advice')}</Text>
          </View>
        ) : (
          <View style={s.example}>
            <Example key={zone} zone={zone ?? null} multiple={multiple} moved={moved} active={open == null}
              toe={intake.toe ?? null} ball={ball} />
          </View>
        )}
      </ScrollView>
      <View style={[s.footer, { paddingBottom: Math.max(20, bottom + 2) }]}>
        {session && <Pressable style={s.link} accessibilityRole="button" onPress={() => show('preview')}>
          <Text style={s.preview}>{t('firstLight.preview')}</Text>
          <HugeiconsIcon icon={ArrowRight01Icon} size={18} color={aqua} />
        </Pressable>}
        <WhiteAction label={t('firstLight.explore')} onPress={next} disabled={busy} />
      </View>
      {open === 'map' && <MapSheet intake={intake} zones={zones} goals={goals} onClose={close} />}
      {session && open === 'preview' && <SessionPreview steps={session.steps} minutes={session.minutes}
        title={zones.length ? zones.map((id) => t(ZONE_LABEL_KEYS[id])).join(' · ') : t(session.titleKey)} onClose={close} />}
    </ReplayMask>
  );
}

const s = StyleSheet.create({
  inside: { marginTop: 55, marginHorizontal: 0, gap: 0 },
  spread: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginTop: 46, paddingTop: 20 },
  rule: { borderTopWidth: 1, borderColor: '#40394E' },
  header: { ...fonts.medium(18, -0.42), color: '#F5F5F7', flexShrink: 1 },
  score: { ...fonts.medium(18, -0.42), color: aqua },
  research: { gap: 9, marginTop: 14 },
  hero: { marginTop: -7, marginBottom: 30 },
  study: { marginRight: 'auto' },
  anchor: { ...fonts.regular(17, -0.3), color: '#F5F5F7' },
  citation: { ...fonts.regular(17, -0.35), lineHeight: 23, color: '#605C6C', marginBottom: 23 },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  reveal: { paddingTop: 18, paddingHorizontal: 20, paddingBottom: 9 },
  mapTitle: { ...fonts.display(31, -1.05), lineHeight: 37, color: '#F5F5F7', marginBottom: 17 },
  zones: { flexDirection: 'row', gap: 6 },
  tab: { flexGrow: 1, flexShrink: 1, minHeight: 44, paddingHorizontal: 6, justifyContent: 'center' },
  area: { ...fonts.regular(18, -0.42), color: '#F5F5F7', textAlign: 'center' },
  current: { borderBottomWidth: 1, borderColor: aqua },
  active: { color: aqua },
  hold: { gap: 12, marginTop: 54, marginBottom: 28 },
  example: { marginTop: 20 },
  footer: { paddingHorizontal: 16, paddingTop: 8, gap: 6 },
  link: { flexDirection: 'row', minHeight: 44, alignItems: 'center', justifyContent: 'center', gap: 6 },
  preview: { ...fonts.regular(17, -0.35), color: aqua },
});
