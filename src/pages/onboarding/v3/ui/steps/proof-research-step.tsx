import * as Haptics from 'expo-haptics';
import { useEffect } from 'react';
import { Image, Linking, StyleSheet, Text } from 'react-native';
import Animated, { ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';

import { v3MaxScale, v3Palette, v3Space, v3Type } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { V3Button } from '@/shared/ui/v3/button';
import { V3Display } from '@/shared/ui/v3/display';
import { V3Body, useV3ScreenTint } from '@/shared/ui/v3/screen';
import { V3StatCard } from '@/shared/ui/v3/stat-card';

import { proofCopy } from '../../model/answers-b';
import type { V3StepProps } from '../step-props';

/** The trial the claim rests on: Rathleff et al., Scand J Med Sci Sports 2015. */
const SOURCE_URL = 'https://pubmed.ncbi.nlm.nih.gov/25145882/';

/** The card pops in at 200 ms, the stamp lands at 300 ms (spec C09 motion). */
const CARD_AT = 200;
const STAMP_AT = 300;

/**
 * Screen `proof-research` (C09): one reason this will be different from what
 * she tried, one named source, one link, and stamp 2. Nothing is written. The
 * headline and the line under it follow what she ticked on `tried` (nothing
 * hurts has its own pair); the card is the same for everybody. The button is
 * her agreeing, not us insisting.
 */
export function ProofResearchStep({ answers, next, busy }: V3StepProps) {
  const t = useT();
  const copy = proofCopy(answers);
  useV3ScreenTint('sky');

  const reduceMotion = useReducedMotion();
  const pop = useSharedValue(reduceMotion ? 1 : 0);
  const fade = useSharedValue(0);
  useEffect(() => {
    fade.value = withDelay(CARD_AT, withTiming(1, { duration: 150, reduceMotion: ReduceMotion.Never }));
    if (!reduceMotion) pop.value = withDelay(CARD_AT, withSpring(1, { damping: 12, stiffness: 240, mass: 1, reduceMotion: ReduceMotion.Never }));
    const stamp = setTimeout(() => void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success), STAMP_AT);
    return () => clearTimeout(stamp);
  }, [fade, pop, reduceMotion]);
  const card = useAnimatedStyle(() => ({ opacity: fade.value, transform: [{ scale: 0.6 + 0.4 * pop.value }] }));

  return (
    <V3Body footer={<V3Button label={t('v3.proof.cta')} onPress={() => next()} loading={busy} />} contentStyle={styles.content}>
      <V3Display text={t(copy.title)} />
      <Text style={styles.line} maxFontSizeMultiplier={v3MaxScale.body}>
        {t(copy.line)}
      </Text>
      <Animated.View style={card}>
        <V3StatCard
          picture={<Image source={require('@assets/exercise-illustrations/heel_raise_towel.webp')} style={styles.picture} resizeMode="cover" accessible={false} />}
          pictureHeight={192}
          strong
          compact
          body={t('v3.proof.fact')}
          sourceLink={t('v3.proof.source')}
          onSource={() => void Linking.openURL(SOURCE_URL)}
        />
      </Animated.View>
      <Text style={styles.honest} maxFontSizeMultiplier={v3MaxScale.body}>
        {t('v3.proof.honest')}
      </Text>
    </V3Body>
  );
}

const styles = StyleSheet.create({
  content: { gap: v3Space.lg, paddingTop: v3Space.sm },
  line: { ...v3Type.body, color: v3Palette.ink },
  picture: { width: '100%', height: '100%' },
  honest: { ...v3Type.caption, color: v3Palette.inkMuted },
});
