import { Redirect, Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Image, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { exerciseById, exerciseCategoryLabel, libraryPartOf, partLabel } from '@/entities/program';
import {
  PROTOCOLS_BY_ID,
  formatProtocolDuration,
  protocolSeconds,
  type Protocol,
  type ProtocolId,
} from '@/entities/protocols';
import { useBrowsingLapsed, useEntitled, useLookingAround } from '@/entities/purchase';
import { colors, fonts, stepsFor } from '@/shared/config';
import { track } from '@/shared/lib/analytics';
import { useT } from '@/shared/lib/i18n';
import { BackSquare, SIDE, SlabButton, Wash } from '@/shared/ui/ref-kit';
import { RoutinePlayer } from '@/widgets/routine-player';
import { readPlaylistResume } from '@/widgets/session-player';

import { POSITION_KEYS } from '../config/copy';
import { useStartRoutine } from '../model/use-start-routine';

/**
 * One routine, as Alan's session page: its moves as a strip of pictures on a
 * tinted top, the title, where it works and how it is done, Start, and the
 * moves down a dashed rail.
 */

export function RoutinePage() {
  const entitled = useEntitled();
  const trying = useLookingAround();
  const browsing = useBrowsingLapsed();
  const { id, from } = useLocalSearchParams<{ id: string; from?: string }>();
  const protocol: Protocol | null =
    id != null && Object.hasOwn(PROTOCOLS_BY_ID, id) ? PROTOCOLS_BY_ID[id as ProtocolId] : null;

  // A link to a routine that does not exist lands on the list of the ones
  // that do, rather than on a blank page.
  if (protocol == null || (!entitled && !trying && !browsing && !protocol.everyone)) return <Redirect href="/" />;
  return <Routine key={protocol.id} protocol={protocol} from={from} />;
}

function Routine({ protocol, from }: { protocol: Protocol; from?: string }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const router = useRouter();
  const t = useT();

  const { gentle, locked, running, start, stop } = useStartRoutine(protocol, from === 'home');
  const resume = !gentle && !running && readPlaylistResume(protocol.steps.map((step) => step.exerciseId)) != null;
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
  const slide = Math.round(width * 0.6);
  const slideHeight = Math.round(slide * 0.95);
  if (gentle) return <Redirect href={{ pathname: '/relief/session', params: { how: 'flare' } }} />;

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ scrollEdgeEffects: { top: 'hidden' } }} />
      <StatusBar style="auto" />
      <View style={styles.wash}>
        <Wash top from={0.9} />
      </View>

      <ScrollView
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: insets.top + 80, paddingBottom: 24 }}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={slide + 12}
          decelerationRate="fast"
          contentContainerStyle={{ paddingHorizontal: (width - slide) / 2, gap: 12 }}>
          {protocol.steps.map((step, i) => {
            const still = stepsFor(step.exerciseId)?.find((pose) => pose.image != null)?.image;
            return (
              <View key={`${step.exerciseId}-${i}`} style={[styles.slide, { width: slide, height: slideHeight }]}>
                {still != null && <Image source={still} resizeMode="cover" style={{ width: slide, height: slideHeight }} accessible={false} />}
              </View>
            );
          })}
        </ScrollView>

        <View style={styles.body}>
          <Text style={styles.title} accessibilityRole="header" maxFontSizeMultiplier={2}>
            {t(protocol.titleKey)}
          </Text>
          <View style={styles.facts}>
            {areas.length > 0 && (
              <Text style={styles.fact}>
                {t('relief.detail.area')} <Text style={styles.factValue}>{areas}</Text>
              </Text>
            )}
            <Text style={styles.fact}>
              {t('relief.detail.position')} <Text style={styles.factValue}>{t(POSITION_KEYS[protocol.position])}</Text>
            </Text>
          </View>

          <SlabButton
            label={resume && !locked ? t('firstRun.session.resume') : t('quick.startDuration', { duration })}
            onPress={start}
            style={styles.start}
          />

          <View style={styles.timeline}>
            {protocol.steps.map((step, i) => {
              const exercise = exerciseById(step.exerciseId);
              const still = stepsFor(step.exerciseId)?.find((pose) => pose.image != null)?.image;
              return (
                <View key={`${step.exerciseId}-${i}`} style={styles.step}>
                  <View style={styles.rail}>
                    <View style={styles.marker} />
                    {i < protocol.steps.length - 1 && <View style={styles.line} />}
                  </View>
                  <View style={styles.stepBody}>
                    <Text style={styles.moveName}>{t(exercise.titleKey)}</Text>
                    <View style={styles.stepRow}>
                      <View style={styles.thumb}>
                        {still != null && <Image source={still} resizeMode="cover" style={styles.thumbImage} accessible={false} />}
                      </View>
                      <View style={styles.stepFacts}>
                        <Text style={styles.moveDose}>{formatProtocolDuration(t, step.seconds)}</Text>
                        <Text style={styles.moveDose}>{exerciseCategoryLabel(exercise.category)}</Text>
                      </View>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>

      <View style={[styles.back, { top: insets.top + 20 }]}>
        <BackSquare onPress={leave} />
      </View>

      {running && (
        <RoutinePlayer
          routine={{
            routineId: protocol.id,
            title: t(protocol.titleKey),
            cue: t(protocol.cueKey),
            minutes: protocol.minutes,
            steps: protocol.steps,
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
  wash: { position: 'absolute', top: 0, left: 0, right: 0, height: 420 },
  slide: { borderRadius: 24, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: colors.surface2 },
  body: { paddingHorizontal: SIDE, paddingTop: 22 },
  title: { ...fonts.semibold(24), color: colors.text },
  facts: { marginTop: 34, gap: 4 },
  fact: { ...fonts.regular(17), color: colors.text2 },
  factValue: { ...fonts.semibold(17), color: colors.text },
  start: { marginTop: 22, height: 48, minHeight: 48 },
  timeline: { marginTop: 24 },
  step: { flexDirection: 'row', gap: 14 },
  rail: { width: 20, alignItems: 'center', paddingTop: 2 },
  marker: { width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, borderColor: colors.separator },
  line: { flex: 1, borderLeftWidth: 1.5, borderStyle: 'dashed', borderColor: colors.separator, marginTop: 4 },
  stepBody: { flex: 1, paddingBottom: 24, gap: 10 },
  stepRow: { flexDirection: 'row', gap: 14, alignItems: 'center' },
  thumb: { width: 64, height: 70, borderRadius: 10, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: colors.surface2 },
  thumbImage: { width: 64, height: 70 },
  stepFacts: { gap: 4 },
  moveName: { ...fonts.semibold(17), color: colors.text },
  moveDose: { ...fonts.regular(17), color: colors.text2 },
  back: { position: 'absolute', left: SIDE },
});
