import ArrowLeft02Icon from '@hugeicons/core-free-icons/ArrowLeft02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Redirect, Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { exerciseById } from '@/entities/program';
import {
  PROTOCOLS_BY_ID,
  PROTOCOL_ART,
  formatProtocolDuration,
  protocolSeconds,
  type Protocol,
  type ProtocolId,
} from '@/entities/protocols';
import { useBrowsingLapsed, useEntitled, useLookingAround } from '@/entities/purchase';
import { GentleDay } from '@/features/gentle-day';
import { colors, fonts } from '@/shared/config';
import { track } from '@/shared/lib/analytics';
import { useT } from '@/shared/lib/i18n';
import { Action } from '@/shared/ui/dawn';
import { NavGlass, useNavGlass } from '@/shared/ui/glass';
import { ExerciseThumbnail } from '@/shared/ui/step-photos';
import { readPlaylistResume } from '@/widgets/session-player';

import { POSITION_KEYS, WHY_KEYS } from '../config/copy';
import { useStartRoutine } from '../model/use-start-routine';
import { RoutinePlayer } from './routine-player';

/**
 * One routine, as a page of its own, in Dawn: its collection cover across
 * the top, the title and a single quiet line of facts under it, why it helps,
 * the moves as an unboxed timeline with a hairline rail, and Start pinned
 * where the thumb is.
 */

const GUTTER = 24;
const BACK_SIZE = 48;
const MARKER = 12;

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

  const glass = useNavGlass();
  const duration = formatProtocolDuration(t, protocolSeconds(protocol));
  const facts = [
    duration,
    t('quick.moves', { count: protocol.steps.length }),
    t(POSITION_KEYS[protocol.position]),
  ].join(' · ');

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ scrollEdgeEffects: { top: 'hidden' } }} />
      <StatusBar style="auto" />

      <ScrollView
        style={{ marginTop: insets.top }}
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: gentle ? Math.max(insets.bottom, 24) : 24 }}>
        <Image
          source={PROTOCOL_ART[protocol.id]}
          style={{ width, height: Math.round(width * 9 / 16) }}
          resizeMode="contain"
          accessibilityIgnoresInvertColors
          accessible={false}
        />

        <View style={styles.body}>
          {gentle && (
            <>
              <GentleDay />
              <View style={styles.rule} />
            </>
          )}
          <Text style={styles.kicker}>{t(gentle ? 'gentleCare.reference' : 'quick.kicker')}</Text>
          <Text style={styles.title} accessibilityRole="header" maxFontSizeMultiplier={2}>
            {t(protocol.titleKey)}
          </Text>
          <Text style={styles.facts}>{facts}</Text>

          <View style={styles.rule} />

          {!gentle && (
            <>
              <Text style={styles.sectionTitle} accessibilityRole="header">
                {t('quick.whyTitle')}
              </Text>
              <Text style={styles.why}>{t(WHY_KEYS[protocol.id])}</Text>
              {protocol.id === 'morning' && <Text style={styles.why}>{t(protocol.cueKey)}</Text>}
              <View style={styles.rule} />
            </>
          )}

          <Text style={styles.sectionTitle} accessibilityRole="header">
            {t('quick.stepsLabel')}
          </Text>
          <View style={styles.timeline}>
            {protocol.steps.map((step, i) => (
              <View key={`${step.exerciseId}-${i}`} style={styles.step}>
                <View style={styles.rail}>
                  <View style={styles.marker} />
                  {i < protocol.steps.length - 1 && <View style={styles.line} />}
                </View>
                <ExerciseThumbnail exerciseId={step.exerciseId} width={64} />
                <View style={styles.stepBody}>
                  <Text style={styles.moveName}>
                    {t(exerciseById(step.exerciseId).titleKey)}
                  </Text>
                  <Text style={styles.moveDose}>
                    {step.switchAtHalf === true
                      ? t('quick.stepSwitch', { duration: formatProtocolDuration(t, step.seconds) })
                      : formatProtocolDuration(t, step.seconds)}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('common.back')}
        onPress={leave}
        style={[styles.back, { top: insets.top + 8 }]}>
        <NavGlass variant="clear" style={styles.backFace}>
          <HugeiconsIcon icon={ArrowLeft02Icon} size={22} color={glass ? '#FFFFFF' : colors.text} strokeWidth={2} />
        </NavGlass>
      </Pressable>

      {!gentle && (
        <View style={[styles.dock, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <Action label={resume && !locked ? t('firstRun.session.resume') : t('quick.startDuration', { duration })} play={!locked} onPress={start} />
          {locked && <Text style={styles.lockedHint}>{t('quick.lockedHint')}</Text>}
        </View>
      )}

      {running && (
        <RoutinePlayer
          protocol={protocol}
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
  body: { paddingHorizontal: GUTTER, paddingTop: 24 },
  kicker: { ...fonts.regular(17), color: colors.text2 },
  title: { ...fonts.bold(32, -0.85), color: colors.text, marginTop: 4 },
  facts: { ...fonts.regular(17), color: colors.text2, marginTop: 8 },
  rule: { height: StyleSheet.hairlineWidth, backgroundColor: colors.separator, marginVertical: 24 },
  sectionTitle: { ...fonts.bold(22, -0.45), color: colors.text },
  why: { ...fonts.regular(17), color: colors.text2, marginTop: 8 },
  timeline: { marginTop: 16 },
  step: { flexDirection: 'row', gap: 16 },
  rail: { width: MARKER, alignItems: 'center', paddingTop: 6 },
  marker: { width: MARKER, height: MARKER, borderRadius: MARKER / 2, backgroundColor: colors.accent },
  line: { flex: 1, width: StyleSheet.hairlineWidth * 2, backgroundColor: colors.separator, marginTop: 4 },
  stepBody: { flex: 1, paddingBottom: 24 },
  moveName: { ...fonts.semibold(17), color: colors.text },
  moveDose: { ...fonts.regular(17), color: colors.text2, marginTop: 2 },
  back: { position: 'absolute', left: 16 },
  backFace: {
    width: BACK_SIZE,
    height: BACK_SIZE,
    borderRadius: BACK_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  dock: {
    paddingHorizontal: GUTTER,
    paddingTop: 8,
    gap: 8,
  },
  lockedHint: { ...fonts.regular(15), color: colors.text2, textAlign: 'center' },
});
