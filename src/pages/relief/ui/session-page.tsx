import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { exerciseById } from '@/entities/program';
import { colors, DEFAULT_PAPER, EXERCISE_PAPER, fonts, stepsFor } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { useTokens } from '@/shared/lib/theme';
import { SIDE, SkipLink, SlabButton, Wash } from '@/shared/ui/ref-kit';
import { REPLAY_MASK } from '@/shared/ui/replay-mask';

import type { ReliefSession } from '../model/session';
import { useReliefSession } from './use-relief-session';
import { ReliefDeck } from './relief-deck';
import { SelectedArea } from './selected-area';

const ART_HEIGHT = 178;
const ARC_RISE = 14;
const PLAY = 52;

/**
 * The one session for where and how it hurts, on Alan's "first exercise"
 * card: the picture, the name, where it is done and how long, Start, and the
 * stop rule in the coach's bubble.
 */
export function ReliefSessionPage({ stacked = false }: { stacked?: boolean }) {
  const t = useT();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { how } = useLocalSearchParams<{ how?: string }>();
  const { session, choices, choice, choose, start, urgent, meta, finished, player } = useReliefSession(stacked ? 'stack' : 'card', how);

  return (
    <View style={styles.screen} {...REPLAY_MASK}>
      {stacked && !urgent ? (
        <ReliefDeck choices={choices} active={choice} choose={choose} start={start} />
      ) : <>
      <Wash start={0.35} />
      <ScrollView contentInsetAdjustmentBehavior="never" contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 12) }}>
        <View style={styles.nav}>
          <SelectedArea />
          <SkipLink label={t('onboarding.cta.skip')} onPress={() => router.back()} />
        </View>
        <View style={styles.card}>
          {urgent ? (
            <View style={styles.body}>
              <Text style={styles.title} accessibilityRole="header">{t('restCare.stop')}</Text>
              <Text style={styles.meta}>{t('safety.resultA')}</Text>
              <SlabButton label={t('common.close')} onPress={finished} style={styles.start} />
            </View>
          ) : <>
          <Pressable accessible={false} onPress={start}><Art session={session} /></Pressable>
          <View style={styles.body}>
            <Text style={styles.title} accessibilityRole="header" maxFontSizeMultiplier={1.3}>
              {t(exerciseById(session.steps[0].exerciseId).titleKey)}
            </Text>
            <Text style={styles.meta} maxFontSizeMultiplier={1.3}>
              {meta}
            </Text>
            <SlabButton label={t('quick.start')} onPress={start} style={styles.start} />
          </View>
          <Pressable style={styles.playWrap} accessible={false} onPress={start}>
            <View style={styles.play}><PlayGlyph /></View>
          </Pressable>
          </>}
        </View>
      {!urgent && <View style={styles.bubble}>
        <Text style={styles.bubbleText} maxFontSizeMultiplier={1.3}>
          {t('relief.card.stop')}
        </Text>
      </View>}
      </ScrollView>
      </>}

      {player}
    </View>
  );
}

/** Alan's play button: a solid rounded triangle. */
function PlayGlyph() {
  const tokens = useTokens();
  return (
    <Svg width={22} height={24} viewBox="0 0 22 24">
      <Path d="M3 2.6 C3 1.1 4.6 0.2 5.9 1 L20 10.3 C21.2 11.1 21.2 12.9 20 13.7 L5.9 23 C4.6 23.8 3 22.9 3 21.4 Z" fill={tokens.colors.onAccent} />
    </Svg>
  );
}

function Art({ session }: { session: ReliefSession }) {
  const tokens = useTokens();
  const id = session.steps[0].exerciseId;
  const still = stepsFor(id)?.find((pose) => pose.image != null)?.image;
  return (
    <View style={[styles.art, { backgroundColor: EXERCISE_PAPER[id] ?? DEFAULT_PAPER }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {still != null && <Image source={still} resizeMode={id === 'fascia_stretch' ? 'cover' : 'contain'} style={styles.artImage} fadeDuration={0} />}
      <Svg style={styles.arc} width="100%" height={ARC_RISE + 1} viewBox={`0 0 100 ${ARC_RISE + 1}`} preserveAspectRatio="none">
        <Path d={`M0 ${ARC_RISE + 1} L0 ${ARC_RISE} Q50 ${-ARC_RISE} 100 ${ARC_RISE} L100 ${ARC_RISE + 1} Z`} fill={tokens.colors.surface} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: SIDE, marginBottom: 10 },
  card: {
    marginHorizontal: SIDE + 1,
    marginBottom: 24,
    borderRadius: 22,
    borderCurve: 'continuous',
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  art: { height: ART_HEIGHT, backgroundColor: colors.surface2, overflow: 'hidden' },
  artImage: { width: '100%', height: ART_HEIGHT - ARC_RISE },
  arc: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  playWrap: { position: 'absolute', top: ART_HEIGHT - PLAY / 2 - 15, alignSelf: 'center' },
  play: {
    width: PLAY,
    height: PLAY,
    borderRadius: 16,
    borderCurve: 'continuous',
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { paddingTop: 22, paddingHorizontal: 15, paddingBottom: 44, alignItems: 'stretch', backgroundColor: colors.surface },
  title: { ...fonts.semibold(22), textAlign: 'center', color: colors.text },
  meta: { ...fonts.regular(17), textAlign: 'center', color: colors.text2, marginTop: 4 },
  start: { marginTop: 22 },
  bubble: {
    marginHorizontal: 24,
    marginTop: 'auto',
    borderRadius: 20,
    borderCurve: 'continuous',
    backgroundColor: colors.surface,
    paddingHorizontal: 13,
    paddingVertical: 12,
  },
  bubbleText: { ...fonts.regular(18), lineHeight: 24, color: colors.text },
});
