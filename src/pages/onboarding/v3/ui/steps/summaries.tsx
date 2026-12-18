import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import ArrowUpRight01Icon from '@hugeicons/core-free-icons/ArrowUpRight01Icon';
import Shield01Icon from '@hugeicons/core-free-icons/Shield01Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Linking, Pressable, StyleSheet, Text, View, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ZONE_LABEL_KEYS } from '@/entities/leg-zone';
import { movementPause } from '@/entities/profile';
import { IN_SESSION_STOP_PAIN } from '@/entities/program';
import { PROTOCOLS_BY_ID } from '@/entities/protocols';
import { description, FootArt, MapCard, mapLabel, MapSheet, pauseReason } from '@/features/foot-map';
import { reliefFor, sessionOf } from '@/features/relief-session';
import { SessionPreview } from '@/features/relief-session/preview';
import { Example } from '@/features/technique';
import { fonts, ROUTINE_STILLS } from '@/shared/config';
import { useT, type Key } from '@/shared/lib/i18n';
import { Sheet } from '@/shared/ui/first-light';
import { ReplayMask } from '@/shared/ui/replay-mask';

import { zonesIn } from '../../../model/pain-areas';
import { listOf } from '../../model/flow';
import { homeZones } from '../../model/full-intake';
import { pauseMovement } from '../../model/intake-screens';
import { outcomeOf } from '../../model/outcome';
import { Action, aqua, Header, Photograph, Question, sheet, WhiteAction } from '../question';
import type { V3StepProps } from '../step-props';

export function StartingPointStep(page: V3StepProps) {
  const t = useT();
  const { intake } = outcomeOf(page.answers);
  const zones = zonesIn(page.answers.pain);
  const score = intake.morningPain;
  return (
    <Question page={page} display title={t('firstLight.map')} subtitle={mapLabel(t, { intake, zones })}
      contentStyle={s.inside} footer={<Action label={t('v3.chrome.next')} onPress={() => page.next()} />}>
      <FootArt height={343} zones={zones} />
      <View style={s.spread}>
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
  const [study, setStudy] = useState(false);
  const paused = pauseMovement(page.answers) || page.answers.motionStopped === 'yes';
  const first = listOf(page.answers.tried)[0];
  const open = () => void Linking.openURL('https://pubmed.ncbi.nlm.nih.gov/25145882/').catch(() => Alert.alert(t('planAnswers.unavailable')));
  return (
    <Question page={page} display title={t(paused ? 'firstLight.first' : 'firstLight.strength')} contentStyle={s.research}
      leading={<>
        <View style={s.hero}>
          <Photograph source={paused ? ROUTINE_STILLS.flare : require('@assets/exercise-photos/heel_raise_plain-3.webp')} zoomMs={2800} />
          <View style={s.fade} />
        </View>
        <Text style={s.eyebrow}>{t('firstLight.research')}</Text>
      </>}
      footer={<>
        <Pressable style={[s.link, { marginRight: 'auto' }]} accessibilityRole="button" onPress={() => setStudy(true)}>
          <Text style={s.anchor}>{t('firstLight.study')}</Text>
          <HugeiconsIcon icon={ArrowUpRight01Icon} size={18} color="#FFF" />
        </Pressable>
        <Action label={t('firstLight.continue')} onPress={() => page.next()} />
      </>}>
      <Text style={sheet.copy}>{t(paused ? 'firstLight.noExercise' : proof[first] ?? 'firstLight.small')}</Text>
      <Text style={s.researchNote}>{t('firstLight.evidence')}</Text>
      {study && (
        <Sheet title={t('firstLight.why')} onClose={() => setStudy(false)}>
          <Text style={sheet.hint}>{t('firstLight.citation')}</Text>
          <Pressable style={[s.link, { marginVertical: 10 }]} accessibilityRole="link" onPress={open}>
            <Text style={s.anchor}>{t('firstLight.website')}</Text>
            <HugeiconsIcon icon={ArrowUpRight01Icon} size={18} color="#FFF" />
          </Pressable>
          <WhiteAction label={t('common.done')} onPress={() => setStudy(false)} />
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

export function PlanRevealStep(page: V3StepProps) {
  const t = useT();
  const { top, bottom } = useSafeAreaInsets();
  const { intake, name, story, settings } = outcomeOf(page.answers);
  const [area, select] = useState(0);
  const [open, show] = useState<'map' | 'preview' | null>(null);
  const close = () => show(null);
  const zones = zonesIn(page.answers.pain);
  const zone = zones[area];
  const paused = movementPause(intake);
  const multiple = zones.length > 1;
  const first = name.split(/\s+/)[0];
  const title = first && first.length < 9 && !first.includes('@') ? t('firstLight.personal', { name: first }) : t('firstLight.map');
  const pick = reliefFor({ how: zones.length ? 'aching' : 'first_steps', zones: homeZones(page.answers), seatedOnly: false, gentle: false });
  const session = !paused && open === 'preview' ? sessionOf(pick, { equipmentMissing: settings.equipmentMissing ?? [], settling: true }) : null;
  return (
    <ReplayMask style={[sheet.fill, { paddingTop: top }]}>
      <Header page={page} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[s.reveal, { paddingBottom: Math.max(22, bottom + 8) }]}>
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
            <Example key={zone} zone={zone ?? null} multiple={multiple} moved={story.moved} active={open == null}
              toe={intake.toe ?? null} ball={listOf(page.answers.equipment).includes('ball')} />
          </View>
        )}
        <View style={sheet.fill} />
        {!paused && <Pressable style={s.link} accessibilityRole="button" onPress={() => show('preview')}>
          <Text style={s.preview}>{t('firstLight.preview')}</Text>
          <HugeiconsIcon icon={ArrowRight01Icon} size={18} color={aqua} />
        </Pressable>}
        <WhiteAction label={t('firstLight.explore')} onPress={() => page.next()} disabled={page.busy} />
      </ScrollView>
      {open === 'map' && <MapSheet intake={intake} zones={zones} goals={story.goals} onClose={close} />}
      {session && <SessionPreview steps={session.steps} position={session.position} minutes={Math.max(1, Math.round(session.seconds / 60))}
        title={pick.kind === 'protocol' ? t(PROTOCOLS_BY_ID[pick.id].titleKey) : t('relief.card.zonesTitle')} onClose={close} />}
    </ReplayMask>
  );
}

const s = StyleSheet.create({
  inside: { marginTop: 0, marginHorizontal: 0, gap: 0 },
  spread: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  header: { ...fonts.medium(19, -0.63), color: '#FCFCFA', flexShrink: 1 },
  score: { ...fonts.regular(24, -0.84), color: aqua },
  research: { marginHorizontal: 0, gap: 12, marginTop: 13 },
  hero: { marginTop: -18, marginHorizontal: -24, height: 337 },
  fade: { ...StyleSheet.absoluteFill, experimental_backgroundImage: 'linear-gradient(180deg, transparent 70%, #1B1C1E)' },
  eyebrow: { ...fonts.semibold(12, 1.55), color: aqua, textTransform: 'uppercase', marginVertical: 14 },
  researchNote: { ...fonts.regular(15, -0.25), color: '#C3C5C6', lineHeight: 21.3 },
  anchor: { ...fonts.regular(17, -0.3), color: '#FCFCFA', textDecorationLine: 'underline' },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  reveal: { paddingTop: 18, paddingHorizontal: 24, flexGrow: 1 },
  mapTitle: { ...fonts.display(34, -1.7), lineHeight: 37, color: '#FCFCFA', marginBottom: 9 },
  zones: { flexDirection: 'row', gap: 6 },
  tab: { flexGrow: 1, flexShrink: 1, minHeight: 44, paddingHorizontal: 6, justifyContent: 'center', borderBottomWidth: 1, borderColor: '#FFFFFF22' },
  area: { ...fonts.regular(15, -0.25), color: '#BFC5C4', textAlign: 'center' },
  current: { borderBottomWidth: 2, borderColor: aqua },
  active: { color: aqua },
  hold: { gap: 15, marginTop: 45, marginBottom: 28 },
  example: { marginTop: 14 },
  link: { flexDirection: 'row', minHeight: 44, alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 5 },
  preview: { ...fonts.regular(16, -0.3), color: aqua },
});
