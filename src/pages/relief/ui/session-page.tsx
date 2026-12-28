import ArrowDown01Icon from '@hugeicons/core-free-icons/ArrowDown01Icon';
import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import ListViewIcon from '@hugeicons/core-free-icons/ListViewIcon';
import Location01Icon from '@hugeicons/core-free-icons/Location01Icon';
import LockKeyIcon from '@hugeicons/core-free-icons/LockKeyIcon';
import PlayIcon from '@hugeicons/core-free-icons/PlayIcon';
import Settings01Icon from '@hugeicons/core-free-icons/Settings01Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ZONE_LABEL_KEYS } from '@/entities/leg-zone';
import { exerciseById, logPain, settleOffset, todayDayNumber, useLogsVersion } from '@/entities/program';
import {
  doctorCleared, sessionName, stopHeld, useDailyZones, type Programme, type SessionId,
} from '@/entities/programme';
import { askForPlans, useEntitled, useFreeSession } from '@/entities/purchase';
import { PICKED_SETS } from '@/entities/protocols/routines';
import { DoctorWarning } from '@/features/doctor-warning';
import { askMorningAgain, programmeSession, sessionFromGrid, useCurrentProgramme } from '@/features/next-session';
import { DoctorCheckButton } from '@/features/safety-check';
import { isPilot } from '@/features/technique';
import { WorkoutOverview } from '@/features/workout-overview';
import { fonts, v3Palette, v3MaxScale } from '@/shared/config';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { useStrengthVersion } from '@/shared/lib/strength';
import { RoutinePlayer, timedPlaylist } from '@/widgets/routine-player';
import { acknowledgePainRule } from '@/widgets/session-player';
import { ReplayMask } from '@/shared/ui/replay-mask';
import { V3Scale } from '@/shared/ui/v3/scale';
import { CircleButton, MovementCover, sheet } from '@/shared/ui/workout';

import { HelpsRow } from './helps-row';
import { useReliefSession } from './use-relief-session';

export function ReliefSessionPage() {
  const programme = useCurrentProgramme();
  return programme ? <ProgrammeCard programme={programme} /> : <LegacyCard />;
}

function ProgrammeCard({ programme }: { programme: Programme }) {
  const t = useT();
  const language = useLanguage();
  const { how, planned, reminder } = useLocalSearchParams<{ how?: string; planned?: string; reminder?: string }>();
  const marks = useDailyZones();
  const router = useRouter();
  const entitled = useEntitled();
  const [playing, setPlaying] = useState(false);
  const [checking, setChecking] = useState(false);
  useLogsVersion();
  useStrengthVersion();
  const now = Date.now();
  const requested = how === 'first_steps_reminder' ? 'first_steps' : how;
  const seatedSample = useFreeSession() === 'seated' && !entitled;
  const selected = sessionFromGrid(programme, requested, marks, now, seatedSample);
  const scheduled = selected === 'aching' && (planned === '1' || reminder === '1');
  const spots = scheduled || !marks.length ? programme.person.where : marks;
  const session = programmeSession(programme, selected, now, marks, spots);
  const id: SessionId = session.pick.kind === 'protocol' ? session.pick.id : 'aching';
  const title = sessionName(programme, id, language, scheduled ? [] : marks);
  const minutes = Math.max(1, Math.round(session.seconds / 60));
  if (stopHeld(programme.person)) return <DoctorWarning onDismiss={() => router.back()} onCleared={doctorCleared} />;
  if (checking) return <MorningCheck programme={programme} onDone={() => router.dismissTo('/')} />;
  const start = () => {
    if (!entitled) return askForPlans('routine', { routine: id, title });
    acknowledgePainRule();
    setPlaying(true);
  };
  const player = playing && <RoutinePlayer
    routine={{ routineId: id, title, minutes, feedback: true, free: false, steps: timedPlaylist(session.steps), softened: session.softened }}
    onClose={() => setPlaying(false)} onFinished={() => {
      setPlaying(false);
      if (id === 'first_steps' && askMorningAgain(Date.now())) setChecking(true);
      else router.dismissTo('/');
    }} />;
  return <SessionContent session={session} zones={[...spots]} how={id} title={title} start={start}
    locked={!entitled} meta={t('quick.minutes', { count: minutes })} player={player}
    direction={id !== selected ? t('quick.paused') : null} urgent={false} />;
}

function MorningCheck({ programme, onDone }: { programme: Programme; onDone: () => void }) {
  const t = useT();
  const { top, bottom } = useSafeAreaInsets();
  const [score, setScore] = useState(programme.person.firstPain ?? 0);
  const save = () => {
    const now = Date.now();
    const day = todayDayNumber(now);
    logPain(day, score, [...programme.person.where], now, 'firstSteps');
    settleOffset(day);
    onDone();
  };
  return <ReplayMask style={s.full}>
    <ScrollView contentContainerStyle={[s.check, { paddingTop: top + 24, paddingBottom: bottom + 24 }]}>
      <Text maxFontSizeMultiplier={v3MaxScale.title} style={s.question} accessibilityRole="header">{t('v3.morning.ask')}</Text>
      <V3Scale value={score} onChange={setScore} ticks minLabel={t('v3.morning.min')} maxLabel={t('v3.morning.max')}
        valueLabel={score => t('v3.morning.a11y', { score })} accessibilityLabel={t('v3.morning.ask')} />
      <Pressable accessibilityRole="button" style={sheet.button} onPress={save}>
        <Text maxFontSizeMultiplier={v3MaxScale.button} style={sheet.buttonText}>{t('v3.morning.cta')}</Text>
      </Pressable>
      <Pressable accessibilityRole="button" style={s.skip} onPress={onDone}>
        <Text maxFontSizeMultiplier={v3MaxScale.button} style={s.skipText}>{t('onboarding.cta.skip')}</Text>
      </Pressable>
    </ScrollView>
  </ReplayMask>;
}

function LegacyCard() {
  const t = useT();
  const params = useLocalSearchParams<{ how?: string; reminder?: string }>();
  const card = useReliefSession('card', params.how, params.reminder === '1');
  const { session, how } = card;
  const paused = session.pick.kind === 'protocol' && session.pick.id === 'flare' && how !== 'flare';
  const title = paused ? t('quick.flare.title')
    : PICKED_SETS.some(id => id === how) ? t(`relief.how.${how}`) : t(exerciseById(session.steps[0].exerciseId).titleKey);
  return <SessionContent {...card} title={title} />;
}

type ContentProps = Pick<ReturnType<typeof useReliefSession>, 'session' | 'zones' | 'direction' | 'start' | 'locked' | 'urgent' | 'meta'>
  & { how: SessionId; title: string; player: React.ReactNode };

function SessionContent({ session, zones, how, direction, start, locked, urgent, meta, player, title }: ContentProps) {
  const t = useT();
  const router = useRouter();
  const { top, bottom } = useSafeAreaInsets();
  const [overview, setOverview] = useState(false);
  const spot = zones.map((zone) => t(ZONE_LABEL_KEYS[zone])).join(', ') || t('relief.home.pick');
  const firstId = session.steps[0].exerciseId;
  const paused = session.pick.kind === 'protocol' && session.pick.id === 'flare' && how !== 'flare';
  return (
    <ReplayMask style={s.full}>
      <StatusBar style="light" />
      {!urgent && <MovementCover id={firstId} full />}
      <View style={[s.nav, { paddingTop: top + 10 }]}>
        <CircleButton clear white icon={ArrowDown01Icon} label={t('common.back')} onPress={() => router.back()} />
        <CircleButton clear white icon={Settings01Icon} label={t('settings.title')} onPress={() => router.push('/settings')} />
      </View>
      <ScrollView contentInsetAdjustmentBehavior="never" contentContainerStyle={[s.content, { paddingBottom: Math.max(bottom, 24) }]}>
        <View style={s.text}>
          <Text maxFontSizeMultiplier={v3MaxScale.display} style={s.title} accessibilityRole="header">{urgent ? t('restCare.stop') : title}</Text>
          <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/relief/where', params: { edit: '1' } })} style={s.area}>
            <HugeiconsIcon icon={Location01Icon} size={18} color="#FFF" />
            <Text maxFontSizeMultiplier={v3MaxScale.chrome} style={s.spot}>{spot}</Text>
          </Pressable>
        </View>
        <View style={s.space} />
        {urgent ? (
          <View style={s.stop}>
            <View style={[s.summary, s.details]}><Text maxFontSizeMultiplier={v3MaxScale.body} style={s.white}>{t('safety.resultA')}</Text></View>
            <DoctorCheckButton />
          </View>
        ) : (
          <>
            {isPilot(firstId) && (
              <Pressable accessibilityRole="button" style={({ pressed }) => [s.example, pressed && sheet.press]}
                onPress={() => router.push({ pathname: '/move/[id]', params: { id: firstId } })}>
                <Text maxFontSizeMultiplier={v3MaxScale.button} style={s.white}>{t('relief.example')}</Text>
                <HugeiconsIcon icon={ArrowRight01Icon} size={18} color="#FFF" />
              </Pressable>
            )}
            <View style={s.summary}>
              <Pressable accessibilityRole="button" onPress={() => setOverview(true)} style={({ pressed }) => [s.details, pressed && sheet.press]}>
                <View style={s.textBlock}>
                  <Text maxFontSizeMultiplier={v3MaxScale.chrome} style={s.white}>{meta}</Text>
                  {paused && <Text maxFontSizeMultiplier={v3MaxScale.body} style={s.white}>{t('quick.paused')}</Text>}
                  {!paused && how === 'at_work' && <Text maxFontSizeMultiplier={v3MaxScale.body} style={s.white}>{t('quick.atWork.cue')}</Text>}
                  {direction && <Text maxFontSizeMultiplier={v3MaxScale.body} style={s.white}>{direction}</Text>}
                  <Text maxFontSizeMultiplier={v3MaxScale.body} style={s.rule}>{t('relief.card.stop')}</Text>
                </View>
                <HugeiconsIcon icon={ArrowRight01Icon} size={19} color="#FFF" />
              </Pressable>
              <HelpsRow zones={zones} />
            </View>
            <View style={s.bottom}>
              <Pressable accessibilityRole="button" accessibilityLabel={t('relief.overview')} onPress={() => setOverview(true)}
                style={({ pressed }) => [s.list, pressed && sheet.press]}>
                <HugeiconsIcon icon={ListViewIcon} size={22} color="#151515" />
              </Pressable>
              <Pressable accessibilityRole="button" onPress={start} style={({ pressed }) => [s.start, pressed && sheet.press]}>
                <HugeiconsIcon icon={locked ? LockKeyIcon : PlayIcon} size={18} color="#FFF" strokeWidth={2.5} />
                <Text maxFontSizeMultiplier={v3MaxScale.button} style={s.white}>{t(locked ? 'yourPlanCare.options' : 'quick.start')}</Text>
              </Pressable>
            </View>
          </>
        )}
      </ScrollView>
      <WorkoutOverview visible={overview} steps={session.steps} onClose={() => setOverview(false)} />
      {player}
    </ReplayMask>
  );
}

const s = StyleSheet.create({
  check: { flexGrow: 1, paddingHorizontal: 24, gap: 24, justifyContent: 'center', backgroundColor: v3Palette.page },
  question: { ...fonts.bold(26), color: v3Palette.ink, textAlign: 'center' },
  skip: { minHeight: 44, justifyContent: 'center', alignItems: 'center' },
  skipText: { ...fonts.medium(17), color: v3Palette.ink },
  full: { flex: 1, backgroundColor: '#27231E' },
  nav: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 8 },
  content: { flexGrow: 1, paddingTop: 24, paddingHorizontal: 16 },
  text: { gap: 3 },
  title: { ...fonts.display(32, -1.2), color: '#FFF', textShadowColor: '#00000063', textShadowRadius: 12 },
  area: { alignSelf: 'flex-start', flexDirection: 'row', gap: 6, alignItems: 'center', minHeight: 40 },
  spot: { ...fonts.medium(17, -0.4), flexShrink: 1, color: '#FFF', textShadowRadius: 8, textShadowColor: '#0008' },
  space: { flex: 1, minHeight: 120 },
  stop: { gap: 16 },
  example: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', minHeight: 44, gap: 6,
    paddingHorizontal: 16, borderRadius: 22, marginBottom: 10, backgroundColor: '#191714AB' },
  summary: { backgroundColor: '#1917149E', borderColor: '#FFFFFF3D', borderWidth: 1, borderRadius: 23, borderCurve: 'continuous' },
  details: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, paddingVertical: 14, minHeight: 82, gap: 7 },
  textBlock: { flex: 1, gap: 8 },
  white: { ...fonts.medium(18, -0.4), color: '#FFF', flexShrink: 1 },
  rule: { ...fonts.regular(17, -0.4), color: '#F4F1EE' },
  bottom: { marginTop: 16, flexDirection: 'row', alignItems: 'center', gap: 16 },
  list: { height: 50, width: 50, borderRadius: 25, backgroundColor: '#FFFFFFCB', alignItems: 'center', justifyContent: 'center' },
  start: { ...sheet.button, flex: 1, backgroundColor: '#202022' },
});
