import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { FadeIn, FadeOut, LayoutAnimationConfig, LinearTransition, ReduceMotion, useReducedMotion } from 'react-native-reanimated';

import { v3MaxScale, v3Motion, v3Palette, v3Radius, v3Size, v3Space, v3Type } from '@/shared/config';
import { QUESTION_LINE_MS, TypedText } from '@/shared/ui/typed-text';

const TAIL = v3Size.bubbleTail;
/** From the bubble's corner to its tail. */
const TAIL_INSET = v3Space.xl;

export type V3BubbleTail = 'left' | 'right' | 'top' | 'bottom' | 'none';

export type V3BubbleProps = {
  text: string;
  /** Which line this is. A new id changes the words in place (the reply to
   * an answer); the same id with new words only redraws them. */
  id?: string;
  /** Which side the mascot is on: the tail points there. */
  tail?: V3BubbleTail;
  /** The first line types itself in. A reply never does: it is read in the
   * moment before the screen moves on. Never under Reduce Motion. */
  typed?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * What the mascot says: a white bubble with a tail towards it.
 *
 * The words change in place, the old line out and the new one in, and the
 * bubble grows or shrinks to them. Read out whole, and again when it changes.
 */
export function V3Bubble({ text, id = 'line', tail = 'left', typed = false, style }: V3BubbleProps) {
  const reduceMotion = useReducedMotion();
  return (
    <Animated.View
      layout={LinearTransition.duration(v3Motion.timing.bubbleIn).reduceMotion(ReduceMotion.System)}
      accessible
      accessibilityLabel={text}
      accessibilityLiveRegion="polite"
      style={[styles.bubble, style]}>
      {/* A square on its corner, half over the bubble: its two outer sides
          carry the bubble's line to a point, its inner half hides the line
          where they meet. */}
      {tail !== 'none' && <View style={[styles.tail, TAILS[tail]]} />}
      <LayoutAnimationConfig skipEntering>
        <Animated.View
          key={id}
          entering={FadeIn.delay(v3Motion.timing.bubbleOut).duration(v3Motion.timing.bubbleIn).reduceMotion(ReduceMotion.Never)}
          exiting={FadeOut.duration(v3Motion.timing.bubbleOut).reduceMotion(ReduceMotion.Never)}>
          {typed && !reduceMotion ? (
            <TypedText text={text} style={styles.text} maxDuration={QUESTION_LINE_MS} />
          ) : (
            <Text style={styles.text} maxFontSizeMultiplier={v3MaxScale.title}>
              {text}
            </Text>
          )}
        </Animated.View>
      </LayoutAnimationConfig>
    </Animated.View>
  );
}

const LINE = v3Size.line;

const styles = StyleSheet.create({
  bubble: {
    paddingVertical: v3Space.md,
    paddingHorizontal: v3Space.lg,
    borderRadius: v3Radius.bubble,
    borderCurve: 'continuous',
    borderWidth: LINE,
    borderColor: v3Palette.line,
    backgroundColor: v3Palette.surface,
  },
  text: { ...v3Type.bubble, color: v3Palette.ink },
  tail: {
    position: 'absolute',
    width: TAIL,
    height: TAIL,
    backgroundColor: v3Palette.surface,
    borderColor: v3Palette.line,
    transform: [{ rotate: '45deg' }],
  },
});

/** Where the tail sits and which two of its sides are drawn, by where it points. */
const TAILS: Record<Exclude<V3BubbleTail, 'none'>, ViewStyle> = {
  left: { left: -TAIL / 2 - LINE / 2, top: TAIL_INSET, borderLeftWidth: LINE, borderBottomWidth: LINE },
  right: { right: -TAIL / 2 - LINE / 2, top: TAIL_INSET, borderRightWidth: LINE, borderTopWidth: LINE },
  top: { top: -TAIL / 2 - LINE / 2, left: TAIL_INSET, borderLeftWidth: LINE, borderTopWidth: LINE },
  bottom: { bottom: -TAIL / 2 - LINE / 2, left: TAIL_INSET, borderRightWidth: LINE, borderBottomWidth: LINE },
};
