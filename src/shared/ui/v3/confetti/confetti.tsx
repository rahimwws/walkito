import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { v3Motion, v3Size, v3Vivid } from '@/shared/config';

import { confettiAt, confettiPieces, type ConfettiPiece } from './pieces';

export type V3ConfettiProps = {
  /** Where it goes off, from the top, as a share of the window's height. */
  originY?: number;
  /** Where it goes off, from the left, as a share of the window's width. */
  originX?: number;
  /** How many pieces. */
  count?: number;
  /** 0 to 1: the share of the screen it covers. A small burst round one thing. */
  reach?: number;
  /** Counted on the UI thread from mount: for a burst that lands on a beat of an entrance. */
  delay?: number;
  /** Called once, when it is over. */
  onDone?: () => void;
};

/**
 * One burst of the five vivid colours, about 1.2 s, once. It plays when it
 * mounts and then draws nothing, so it can never loop: to burst again, mount
 * it again (`key`). Never in the way of a tap, never over the words (the
 * caller puts it behind the headline), and nothing at all under Reduce
 * Motion, where the burst would only be noise.
 */
export function V3Confetti({ originY = 0.45, originX = 0.5, count = v3Size.confettiPieces, reach = 1, delay = 0, onDone }: V3ConfettiProps) {
  const reduceMotion = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const [over, setOver] = useState(false);
  const clock = useSharedValue(0);
  const pieces = useMemo(
    () => confettiPieces(count, { width, height, originY, reach }, v3Size.confettiPiece, v3Vivid.length),
    [width, height, originY, count, reach],
  );

  useEffect(() => {
    if (reduceMotion) {
      setOver(true);
      onDone?.();
      return;
    }
    clock.value = withDelay(
      delay,
      withTiming(1, { duration: v3Motion.timing.confetti, easing: Easing.linear, reduceMotion: ReduceMotion.Never }, (finished) => {
        'worklet';
        if (finished) scheduleOnRN(setOver, true);
      }),
    );
    // Once, as it mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (over && !reduceMotion) onDone?.();
    // `over` is the end.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [over]);

  if (over) return null;
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={StyleSheet.absoluteFill}>
      {pieces.map((piece, i) => (
        <Piece key={i} piece={piece} clock={clock} left={width * originX} top={height * originY} />
      ))}
    </View>
  );
}

function Piece({ piece, clock, left, top }: { piece: ConfettiPiece; clock: { value: number }; left: number; top: number }) {
  const style = useAnimatedStyle(() => {
    const at = confettiAt(piece, clock.value);
    return { opacity: at.opacity, transform: [{ translateX: at.x }, { translateY: at.y }, { rotate: `${at.rotate}deg` }] };
  });
  return (
    <Animated.View
      style={[
        styles.piece,
        { left, top, width: piece.width, height: piece.height, borderRadius: piece.round ? piece.width / 2 : v3Size.line, backgroundColor: v3Vivid[piece.tone] },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  piece: { position: 'absolute', opacity: 0 },
});
