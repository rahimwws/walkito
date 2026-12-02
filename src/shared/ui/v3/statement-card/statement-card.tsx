import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { v3MaxScale, v3Motion, v3Palette, v3Radius, v3Shadow, v3Size, v3Space, v3Type } from '@/shared/config';

import { V3Button } from '../button';
import { behindOf } from '../stack';
import { leaveTarget, type CardAnswer } from './leave';

export type { CardAnswer } from './leave';

export type V3StatementCardProps = {
  /** What she is asked to agree with, in the first person: "My heel hurts when I step out of bed." */
  statement: string;
  /** The picture over the statement, on its own well. Left out, no well. */
  picture?: ReactNode;
  yesLabel: string;
  noLabel: string;
  /** Called once the card has left, with the way it went. The next statement is the same card with a new `key`. */
  onAnswer: (answer: CardAnswer) => void;
  /** How many more cards wait behind this one, up to two: they show as the edges of a stack. */
  behind?: number;
  style?: StyleProp<ViewStyle>;
};

/**
 * A first-person statement, with a picture if it has one, and two equal
 * buttons. The card leaves towards the answer given (Yes to the right, No to
 * the left), and `onAnswer` is called once it has gone, so the next card can
 * come in. The next one arrives from a little below, settling.
 *
 * Both answers are plain buttons, so a screen reader answers without any
 * swipe. A second tap while the card is leaving is ignored.
 */
export function V3StatementCard({ statement, picture, yesLabel, noLabel, onAnswer, behind = 0, style }: V3StatementCardProps) {
  const reduceMotion = useReducedMotion();
  const [width, setWidth] = useState(0);
  const answered = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shown = useSharedValue(0);
  const x = useSharedValue(0);
  const turn = useSharedValue(0);
  const out = useSharedValue(0);

  useEffect(() => {
    shown.value = withSpring(1, { ...v3Motion.spring.settle, reduceMotion: ReduceMotion.System });
  }, [shown]);

  useEffect(
    () => () => {
      if (timer.current != null) clearTimeout(timer.current);
    },
    [],
  );

  const answer = (which: CardAnswer) => {
    if (answered.current) return;
    answered.current = true;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const to = leaveTarget(which, width, reduceMotion);
    const timing = { duration: v3Motion.timing.cardExit, easing: Easing.bezier(...v3Motion.easing.exit), reduceMotion: ReduceMotion.Never };
    x.value = withTiming(to.x, timing);
    turn.value = withTiming(to.rotate, timing);
    out.value = withTiming(1, timing);
    timer.current = setTimeout(() => onAnswer(which), v3Motion.timing.cardExit);
  };

  const card = useAnimatedStyle(() => ({
    opacity: (0.4 + 0.6 * Math.min(shown.value, 1)) * (1 - out.value),
    transform: [
      { translateY: (1 - shown.value) * v3Size.stackDrop * 2 },
      { translateX: x.value },
      { rotate: `${turn.value}deg` },
      { scale: 0.96 + 0.04 * Math.min(shown.value, 1) },
    ],
  }));

  return (
    <View style={style} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      {behindOf(behind, v3Size.stackInset, v3Size.stackDrop).map((back, i) => (
        <View
          key={i}
          style={[styles.back, { left: back.inset, right: back.inset, top: back.drop, bottom: -back.drop, opacity: back.fade, zIndex: -1 - i }]}
        />
      ))}
      <Animated.View accessible={false} style={[styles.card, card]}>
        {picture != null && <View style={styles.picture}>{picture}</View>}
        <Text accessibilityRole="header" style={styles.statement} maxFontSizeMultiplier={v3MaxScale.title}>
          {statement}
        </Text>
        <View style={styles.answers}>
          <V3Button label={noLabel} variant="secondary" haptic="none" onPress={() => answer('no')} style={styles.answer} />
          <V3Button label={yesLabel} variant="secondary" haptic="none" onPress={() => answer('yes')} style={styles.answer} />
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: v3Space.lg,
    padding: v3Space.xl,
    borderRadius: v3Radius.card,
    borderCurve: 'continuous',
    backgroundColor: v3Palette.surface,
    boxShadow: v3Shadow.card,
  },
  back: {
    position: 'absolute',
    borderRadius: v3Radius.card,
    borderCurve: 'continuous',
    backgroundColor: v3Palette.surface,
    boxShadow: v3Shadow.card,
  },
  picture: {
    height: v3Size.statementPicture,
    marginHorizontal: -v3Space.xl + v3Space.sm,
    marginTop: -v3Space.xl + v3Space.sm,
    borderRadius: v3Radius.option,
    borderCurve: 'continuous',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: v3Palette.page,
  },
  statement: { ...v3Type.heading, color: v3Palette.ink },
  answers: { flexDirection: 'row', gap: v3Space.md },
  answer: { flex: 1 },
});
