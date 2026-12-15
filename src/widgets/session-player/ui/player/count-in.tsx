import NextIcon from '@hugeicons/core-free-icons/NextIcon';
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  ReduceMotion,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';

import { COUNT_IN_FROM, countInAt } from '../../model/count-in';
import { playCountInCue, preloadCountInSounds } from '../../model/count-in-sound';
import { GUTTER, GlyphButton, MoveStage, NUMERAL_SCALE, TITLE_SCALE, dawnType, peach } from './dawn-parts';

export type CountInProps = {
  /** Wall-clock ms the count started; null hides it. */
  from: number | null;
  /** "Get ready" for the first move of a sitting, "Next up" after it. */
  eyebrow: string;
  /** The move about to start. */
  title: string;
  /** Its catalogue id, for its drawing on the peach surface. */
  exerciseId?: string | null;
  /** Where the screen begins under the host's header. */
  top?: number;
  /** The host's bottom inset; the safe area when left out. */
  bottom?: number;
  /** At go, or on a tap. Once per `from`. */
  onDone: () => void;
};

const POLL_MS = 100;
const FADE_IN_MS = 160;
const GO_HOLD_MS = 140;
const FADE_OUT_MS = 220;
const NUMBER = 150;

/**
 * Three, two, one, go: one warm full-bleed peach surface with the move's name
 * and its drawing on it, the count in big accent numerals on the page under
 * it, and a quiet skip. Read off the wall clock (`countInAt`), with a tick and a tap
 * on each number and a firmer cue on go. A tap anywhere starts the move now.
 * Mounted around one shared value by hand, never with entering/exiting
 * builders, so a builder that fails can never leave an invisible layer
 * swallowing taps.
 */
export function CountIn({ from, eyebrow, title, exerciseId = null, top = 0, bottom, onDone }: CountInProps) {
  const t = useT();
  const insets = useSafeAreaInsets();
  const [mounted, setMounted] = useState(from != null);
  const [shown, setShown] = useState(COUNT_IN_FROM);
  const [finishedFor, setFinishedFor] = useState<number | null>(null);
  const fade = useSharedValue(0);
  const pop = useSharedValue(1);

  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;
  const fromRef = useRef(from);
  fromRef.current = from;
  const doneFor = useRef<number | null>(null);
  const leaving = useRef(false);

  const land = useCallback(
    (next: number) => {
      setShown(next);
      pop.value = withSequence(
        withTiming(0.92, { duration: 0 }),
        withTiming(1, { duration: 360, easing: Easing.out(Easing.cubic), reduceMotion: ReduceMotion.System }),
      );
    },
    [pop],
  );

  const fadeOut = useCallback(
    (delay: number) => {
      if (leaving.current) return;
      leaving.current = true;
      fade.value = withDelay(
        delay,
        withTiming(0, { duration: FADE_OUT_MS, easing: Easing.in(Easing.cubic), reduceMotion: ReduceMotion.System }, (finished) => {
          if (finished) runOnJS(setMounted)(false);
        }),
      );
    },
    [fade],
  );

  const go = useCallback(() => {
    const current = fromRef.current;
    if (current == null || doneFor.current === current) return;
    doneFor.current = current;
    setFinishedFor(current);
    land(0);
    playCountInCue('go');
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    fadeOut(GO_HOLD_MS);
    onDoneRef.current();
  }, [land, fadeOut]);

  useEffect(() => {
    if (from == null) {
      fadeOut(0);
      return undefined;
    }
    preloadCountInSounds();
    leaving.current = false;
    setMounted(true);
    fade.value = withTiming(1, { duration: FADE_IN_MS, easing: Easing.out(Easing.cubic), reduceMotion: ReduceMotion.System });
    let said: number | null = null;
    const read = () => {
      if (doneFor.current === from) return;
      const next = countInAt(Date.now() - from);
      if (next === said) return;
      said = next;
      if (next <= 0) {
        go();
        return;
      }
      land(next);
      playCountInCue('tick');
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Rigid);
    };
    read();
    const id = setInterval(read, POLL_MS);
    return () => clearInterval(id);
  }, [from, fade, fadeOut, go, land]);

  const { fontScale, width, height } = useWindowDimensions();
  const stacked = fontScale > 1.6;
  const hostStyle = useAnimatedStyle(() => ({ opacity: fade.value }));
  const numberStyle = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));

  if (!mounted) return null;
  const counting = from != null && finishedFor !== from;
  const artWidth = Math.round(Math.min(width - GUTTER * 2, 340));
  const artHeight = Math.round(Math.min(artWidth * 0.62, height * 0.26));

  return (
    <Animated.View style={[styles.host, { top }, hostStyle]} pointerEvents={counting ? 'auto' : 'none'}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${eyebrow}. ${title}`}
        accessibilityHint={t('player.countIn.tapToStart')}
        onPress={go}
        style={[styles.fill, { paddingBottom: bottom ?? Math.max(insets.bottom, 20) }]}>
        <View style={styles.peach}>
          <Text style={styles.eyebrow} maxFontSizeMultiplier={TITLE_SCALE}>
            {eyebrow}
          </Text>
          <Text maxFontSizeMultiplier={TITLE_SCALE} style={styles.title}>
            {title}
          </Text>
          {!stacked && exerciseId != null && (
            <MoveStage exerciseId={exerciseId} width={artWidth} height={artHeight} style={styles.art} />
          )}
        </View>
        <View style={styles.count}>
          <Animated.Text
            accessibilityLiveRegion="assertive"
            maxFontSizeMultiplier={NUMERAL_SCALE}
            adjustsFontSizeToFit
            numberOfLines={1}
            style={[styles.number, numberStyle]}>
            {shown > 0 ? String(shown) : t('player.countIn.go')}
          </Animated.Text>
        </View>
        <View style={styles.skip}>
          <GlyphButton icon={NextIcon} size={56} iconSize={26} accent label={t('player.countIn.tapToStart')} onPress={go} />
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  host: { position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 50, backgroundColor: colors.bg },
  fill: { flex: 1 },
  peach: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    backgroundColor: peach,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    borderCurve: 'continuous',
    paddingHorizontal: GUTTER,
    paddingTop: 24,
    paddingBottom: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  eyebrow: { ...dawnType.meta, color: colors.text2, textAlign: 'center' },
  title: { ...dawnType.title, color: colors.text, textAlign: 'center' },
  art: { marginTop: 18 },
  count: { paddingHorizontal: GUTTER, paddingTop: 12, alignItems: 'center' },
  number: {
    ...fonts.bold(NUMBER, -4),
    lineHeight: NUMBER * 1.1,
    color: colors.accent,
    fontVariant: ['tabular-nums'],
    textAlign: 'center',
    alignSelf: 'stretch',
  },
  skip: { alignItems: 'center', paddingTop: 4, paddingBottom: 4 },
});
