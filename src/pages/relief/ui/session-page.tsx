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
import { exerciseById } from '@/entities/program';
import { PICKED_SETS } from '@/entities/protocols/routines';
import { DoctorCheckButton } from '@/features/safety-check';
import { isPilot } from '@/features/technique';
import { WorkoutOverview } from '@/features/workout-overview';
import { fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { ReplayMask } from '@/shared/ui/replay-mask';
import { CircleButton, MovementCover, sheet } from '@/shared/ui/workout';

import { HelpsRow } from './helps-row';
import { useReliefSession } from './use-relief-session';

export function ReliefSessionPage() {
  const t = useT();
  const router = useRouter();
  const { top, bottom } = useSafeAreaInsets();
  const params = useLocalSearchParams<{ how?: string; reminder?: string }>();
  const { session, zones, how, direction, start, locked, urgent, meta, player } = useReliefSession('card', params.how, params.reminder === '1');
  const [overview, setOverview] = useState(false);
  const spot = zones.map((zone) => t(ZONE_LABEL_KEYS[zone])).join(', ') || t('relief.home.pick');
  const firstId = session.steps[0].exerciseId;
  const paused = session.pick.kind === 'protocol' && session.pick.id === 'flare' && how !== 'flare';
  const title = paused ? t('quick.flare.title')
    : PICKED_SETS.some(id => id === how) ? t(`relief.how.${how}`) : t(exerciseById(firstId).titleKey);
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
          <Text style={s.title} accessibilityRole="header">{urgent ? t('restCare.stop') : title}</Text>
          <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/relief/where', params: { edit: '1' } })} style={s.area}>
            <HugeiconsIcon icon={Location01Icon} size={18} color="#FFF" />
            <Text style={s.spot}>{spot}</Text>
          </Pressable>
        </View>
        <View style={s.space} />
        {urgent ? (
          <View style={s.stop}>
            <View style={[s.summary, s.details]}><Text style={s.white}>{t('safety.resultA')}</Text></View>
            <DoctorCheckButton />
          </View>
        ) : (
          <>
            {isPilot(firstId) && (
              <Pressable accessibilityRole="button" style={({ pressed }) => [s.example, pressed && sheet.press]}
                onPress={() => router.push({ pathname: '/move/[id]', params: { id: firstId } })}>
                <Text style={s.white}>{t('relief.example')}</Text>
                <HugeiconsIcon icon={ArrowRight01Icon} size={18} color="#FFF" />
              </Pressable>
            )}
            <View style={s.summary}>
              <Pressable accessibilityRole="button" onPress={() => setOverview(true)} style={({ pressed }) => [s.details, pressed && sheet.press]}>
                <View style={s.textBlock}>
                  <Text style={s.white}>{meta}</Text>
                  {paused && <Text style={s.white}>{t('quick.paused')}</Text>}
                  {!paused && how === 'at_work' && <Text style={s.white}>{t('quick.atWork.cue')}</Text>}
                  {direction && <Text style={s.white}>{direction}</Text>}
                  <Text style={s.rule}>{t('relief.card.stop')}</Text>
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
                <Text style={s.white}>{t(locked ? 'yourPlanCare.options' : 'quick.start')}</Text>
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
