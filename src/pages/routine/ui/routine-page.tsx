import ArrowDown01Icon from '@hugeicons/core-free-icons/ArrowDown01Icon';
import ListViewIcon from '@hugeicons/core-free-icons/ListViewIcon';
import { Redirect, Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { libraryPartOf, partLabel, useLogsVersion, usePlanVersion } from '@/entities/program';
import { useIntake } from '@/entities/profile';
import {
  PROTOCOLS_BY_ID,
  adaptProtocol,
  formatProtocolDuration,
  protocolForSide,
  protocolSeconds,
  type Protocol,
  type ProtocolId,
} from '@/entities/protocols';
import { useBrowsingLapsed, useEntitled, useLookingAround } from '@/entities/purchase';
import { useZones } from '@/features/selected-zones';
import { sessionLimits } from '@/features/session-limits';
import { WorkoutOverview } from '@/features/workout-overview';
import { fonts } from '@/shared/config';
import { sideRole } from '@/shared/lib/exercise-motion';
import { track } from '@/shared/lib/analytics';
import { useT } from '@/shared/lib/i18n';
import { CircleButton, MovementCover, sheet } from '@/shared/ui/workout';
import { RoutinePlayer, timedPlaylist } from '@/widgets/routine-player';
import { readPlaylistResume, sideAt } from '@/widgets/session-player';

import { POSITION_KEYS } from '../config/copy';
import { useStartRoutine } from '../model/use-start-routine';

export function RoutinePage() {
  const entitled = useEntitled();
  const trying = useLookingAround();
  const browsing = useBrowsingLapsed();
  const intake = useIntake();
  const zones = useZones();
  usePlanVersion();
  useLogsVersion();
  const { id, from } = useLocalSearchParams<{ id: string; from?: string }>();
  const protocol: Protocol | null =
    id != null && Object.hasOwn(PROTOCOLS_BY_ID, id) ? PROTOCOLS_BY_ID[id as ProtocolId] : null;

  // A link to a routine that does not exist lands on the list of the ones
  // that do, rather than on a blank page.
  if (protocol == null || (!entitled && !trying && !browsing && !protocol.everyone)) return <Redirect href="/" />;
  const limits = { ...sessionLimits(intake), achilles: zones.includes('achilles') };
  const adapted = adaptProtocol(protocolForSide(protocol, intake?.side), limits);
  return <Routine key={protocol.id} protocol={adapted} from={from} />;
}

function Routine({ protocol, from }: { protocol: Protocol; from?: string }) {
  const insets = useSafeAreaInsets();
  const [overview, setOverview] = useState(false);
  const router = useRouter();
  const t = useT();

  const { gentle, locked, running, start, stop } = useStartRoutine(protocol, from === 'home');
  const resume = !gentle && !running && readPlaylistResume(
    protocol.steps.map(step => step.dose ? `${step.exerciseId}:${step.seconds}` : step.exerciseId),
    protocol.steps.map(step => step.exerciseId),
  ) != null;
  // The first-step routine, opened from its morning: counted from start to end.
  const firstSteps = protocol?.id === 'first_steps';
  useEffect(() => {
    if (running && firstSteps)
      track('first_step_session_started', { from: from === 'notification' ? 'notification' : 'app_open' });
  }, [running, firstSteps, from]);

  const leave = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/exercises');
  };

  const duration = formatProtocolDuration(t, protocolSeconds(protocol));
  const areas = [...new Set(protocol.steps.map((step) => libraryPartOf(step.exerciseId)).filter((part) => part != null))]
    .map((part) => partLabel(t, part))
    .join(', ');
  const first = protocol.steps[0];
  const initialSide = first.fixedSide ?? (first.switchAtHalf ? sideAt(0, first.seconds).side : null);
  const direction = initialSide ? t(`player.side.${sideRole(first.exerciseId)}.${initialSide}`) : null;
  if (gentle) return <Redirect href={{ pathname: '/relief/session', params: { how: 'flare' } }} />;

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ scrollEdgeEffects: { top: 'hidden' } }} />
      <StatusBar style="light" />
      <MovementCover id={first.exerciseId} full />
      <ScrollView contentInsetAdjustmentBehavior="never" showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.body, { paddingTop: insets.top + 10, paddingBottom: Math.max(insets.bottom, 24) }]}>
        <CircleButton icon={ArrowDown01Icon} label={t('common.back')} onPress={leave} clear white />
        <Text style={styles.title} accessibilityRole="header">{t(protocol.titleKey)}</Text>
        {areas.length > 0 && <Text style={styles.label}>{areas}</Text>}
        <View style={styles.space} />
        <View style={styles.summary}>
          <Text style={styles.label}>{t(POSITION_KEYS[protocol.position])}</Text>
          {!resume && direction && <Text style={styles.label}>{direction}</Text>}
          <Text style={styles.label}>{t('relief.card.stop')}</Text>
        </View>
        <View style={styles.actions}>
          <CircleButton icon={ListViewIcon} label={t('relief.overview')} onPress={() => setOverview(true)} />
          <Pressable accessibilityRole="button" onPress={start} style={({ pressed }) => [styles.start, pressed && sheet.press]}>
            <Text style={styles.label}>{locked ? t('yourPlanCare.options') : resume ? t('firstRun.session.resume') : t('quick.startDuration', { duration })}</Text>
          </Pressable>
        </View>
      </ScrollView>
      <WorkoutOverview visible={overview} steps={protocol.steps} onClose={() => setOverview(false)} />
      {running && (
        <RoutinePlayer
          routine={{
            routineId: protocol.id,
            title: t(protocol.titleKey),
            cue: first.exerciseId === 'heel_raise_seated' ? undefined : t(protocol.cueKey),
            minutes: protocol.minutes,
            steps: timedPlaylist(protocol.steps),
            free: protocol.free,
            everyone: protocol.everyone,
          }}
          onClose={() => {
            stop();
            if (from === 'home') leave();
          }}
          onFinished={() => {
            if (firstSteps) track('first_step_session_completed');
            stop();
            leave();
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  body: { flexGrow: 1, paddingHorizontal: 16, gap: 12 },
  space: { flex: 1, minHeight: 180 },
  title: { ...fonts.display(32, -1.2), color: '#FFF', marginTop: 12 },
  label: { ...fonts.medium(17, -0.3), color: '#FFF', flexShrink: 1 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  summary: { padding: 16, gap: 8, backgroundColor: '#191714AF', borderRadius: 22 },
  start: { ...sheet.button, backgroundColor: '#202022', flex: 1, paddingHorizontal: 16 },
});
