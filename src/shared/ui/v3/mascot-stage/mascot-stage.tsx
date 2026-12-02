import { useCallback, useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';
import { AccessibilityInfo, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { v3Motion, v3Palette, v3PastelsDeep, v3Size, v3Space, type V3Pastel } from '@/shared/config';
import { Mascot, type MascotHandle, type MascotRig, type MascotShot, type MascotState } from '@/shared/ui/mascot';

import { replyHold, swapAt, swapDuration } from './beat';
import { V3Bubble } from './bubble';

/** How the mascot stands: a pose, and how it is worn. */
export type V3MascotPose = {
  rig: MascotRig;
  /** `idle`, `thinking` and `sad` hold; `wave`, `happy` and `celebrate` play once and settle. */
  state?: MascotState;
  /** How hard `sad` is, 0 to 1. */
  intensity?: number;
  /** The sore-foot pose with its ache marks showing. */
  ache?: boolean;
  mirrored?: boolean;
};

/** What an answer makes it do. */
export type V3MascotReply = Partial<V3MascotPose> & {
  /** What its bubble says instead of the question. */
  line?: string;
  /** A move to play once the new pose is up (a nod, a hop). */
  shot?: MascotShot;
  /** How long this holds before `then` runs. By default `replyAdvance`
   * with a line and `pickAdvance` without (`v3Motion.timing`). */
  ms?: number;
};

export type V3MascotStageHandle = {
  /** The answer beat: change pose, say `line`, then call `then` once it has
   * been seen. A second reply replaces the first, and its `then` with it. */
  react: (reply: V3MascotReply, then?: () => void) => void;
  /** A move on the pose that is up. */
  play: (shot: MascotShot) => void;
  /** Back to the pose and the line the props give. */
  settle: () => void;
};

export type V3MascotStageProps = V3MascotPose & {
  /** The side of the mascot's square. `v3Size.mascotAsk` beside a question,
   * `v3Size.mascotHero` on a giving screen. */
  size?: number;
  /** Stands in a disc of this pastel's deep shade. Left out, it stands
   * straight on what is behind it, which must then be a tint: the mascot is
   * white, and is never drawn on the white surface. */
  disc?: V3Pastel;
  /** What is behind it when there is no disc, for the outline. The page by default. */
  surface?: string;
  /** What it says. No bubble without it. */
  line?: string;
  /** Where the bubble is: to its right, to its left (`before`, the asking
   * screens: the mascot stands at the right edge), under it, or over it. */
  bubble?: 'beside' | 'before' | 'below' | 'above';
  /** The line types itself in as the screen arrives. */
  typed?: boolean;
  /** Stops its idle loop: something covers it, or its screen is not in front. */
  paused?: boolean;
  ref?: Ref<V3MascotStageHandle>;
  style?: StyleProp<ViewStyle>;
};

const EASE = Easing.bezier(...v3Motion.easing.settle);

/**
 * The mascot on a v3 screen, with what it says.
 *
 * It asks in one pose and answers in another: `react` changes the pose,
 * replaces the words in its bubble and calls back once that has been seen,
 * which is when a screen moves on. A change of the `rig` prop is the same
 * change of pose without the callback (the scale's thumb crossing into
 * another band).
 *
 * The change is a squash: down, the new pose swapped in at the bottom, up
 * past level and back. The squash hides the swap, and that two poses have
 * different petals. Under Reduce Motion it is one short fade, and the mascot
 * itself is the still art.
 *
 * Always drawn white with an ink outline, on a disc or a tint, and standing
 * on the shadow the rig draws under its feet.
 */
export function V3MascotStage({
  rig,
  state = 'idle',
  intensity,
  ache,
  mirrored,
  size = v3Size.mascotAsk,
  disc,
  surface = v3Palette.page,
  line,
  bubble = 'beside',
  typed = false,
  paused,
  ref,
  style,
}: V3MascotStageProps) {
  const reduceMotion = useReducedMotion();
  const [reply, setReply] = useState<V3MascotReply | null>(null);
  const wanted: V3MascotPose = {
    rig: reply?.rig ?? rig,
    state: reply?.state ?? (reply?.rig != null ? 'idle' : state),
    intensity: reply?.intensity ?? intensity,
    ache: reply?.ache ?? ache,
    mirrored: reply?.mirrored ?? mirrored,
  };
  /** The pose on screen: it trails `wanted` by the first half of a change. */
  const [drawn, setDrawn] = useState<MascotRig>(wanted.rig);

  const squash = useSharedValue(1);
  const opacity = useSharedValue(1);
  const mascot = useRef<MascotHandle>(null);
  const swapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shotTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const thenTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clear = (timer: { current: ReturnType<typeof setTimeout> | null }) => {
    if (timer.current != null) clearTimeout(timer.current);
    timer.current = null;
  };

  // A change of pose, from a reply or from the props.
  const wantedRig = wanted.rig;
  useEffect(() => {
    if (wantedRig === drawn) return undefined;
    const ms = v3Motion.timing;
    if (reduceMotion) {
      opacity.value = withSequence(
        withTiming(0, { duration: ms.rigFade / 2, reduceMotion: ReduceMotion.Never }),
        withTiming(1, { duration: ms.rigFade / 2, reduceMotion: ReduceMotion.Never }),
      );
    } else {
      squash.value = withSequence(
        withTiming(0.84, { duration: ms.rigSquash, easing: Easing.in(Easing.quad) }),
        withTiming(1.05, { duration: ms.rigRise, easing: EASE }),
        withTiming(1, { duration: ms.rigLand, easing: EASE }),
      );
    }
    swapTimer.current = setTimeout(() => setDrawn(wantedRig), swapAt(ms, reduceMotion));
    return () => clear(swapTimer);
    // `drawn` follows the swap; the pose asked for is the trigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wantedRig, reduceMotion]);

  // The props moved on (another question, another band of the scale): what
  // was a reply to the last one is over.
  useEffect(() => {
    setReply(null);
  }, [rig, line]);

  useEffect(
    () => () => {
      clear(swapTimer);
      clear(shotTimer);
      clear(thenTimer);
    },
    [],
  );

  const react = useCallback(
    (next: V3MascotReply, then?: () => void) => {
      clear(shotTimer);
      clear(thenTimer);
      setReply(next);
      const ms = v3Motion.timing;
      if (next.line != null && next.line !== '') AccessibilityInfo.announceForAccessibility(next.line);
      if (next.shot != null) {
        const shot = next.shot;
        // Once it is standing again in the new pose.
        shotTimer.current = setTimeout(() => mascot.current?.play(shot), next.rig != null ? swapDuration(ms, reduceMotion) + 40 : 0);
      }
      if (then != null) thenTimer.current = setTimeout(then, replyHold(next, ms, reduceMotion));
    },
    [reduceMotion],
  );

  useImperativeHandle(
    ref,
    () => ({
      react,
      play: (shot) => mascot.current?.play(shot),
      settle: () => {
        clear(shotTimer);
        clear(thenTimer);
        setReply(null);
      },
    }),
    [react],
  );

  const moved = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: (size * (1 - squash.value)) / 2 }, { scaleY: squash.value }],
  }));

  const said = reply?.line ?? line;
  const behind = disc != null ? v3PastelsDeep[disc] : surface;

  return (
    <View style={[bubble === 'beside' || bubble === 'before' ? styles.beside : styles.stacked, style]}>
      {said != null && bubble === 'before' && (
        <V3Bubble text={said} id={reply?.line != null ? 'reply' : 'line'} tail="right" typed={typed && reply == null} style={styles.beforeBubble} />
      )}
      {said != null && bubble === 'above' && <V3Bubble text={said} id={reply?.line != null ? 'reply' : 'line'} tail="bottom" typed={typed && reply == null} />}
      <View style={[{ width: size, height: size }, styles.figure, bubble === 'before' && styles.onGround]}>
        {disc != null && <View style={[styles.disc, { borderRadius: size / 2, backgroundColor: behind }]} />}
        <Animated.View style={moved}>
          <Mascot
            ref={mascot}
            // A new pose is a new drawing: nothing of the old one's motion carries over.
            key={drawn.name}
            rig={drawn}
            state={drawn === wanted.rig ? wanted.state : 'idle'}
            intensity={wanted.intensity}
            ache={wanted.ache}
            mirrored={wanted.mirrored}
            size={size}
            surface={behind}
            paper={v3Palette.surface}
            ink={v3Palette.ink}
            paused={paused}
            easterEgg={false}
          />
        </Animated.View>
      </View>
      {said != null && bubble !== 'above' && bubble !== 'before' && (
        <V3Bubble
          text={said}
          id={reply?.line != null ? 'reply' : 'line'}
          tail={bubble === 'beside' ? 'left' : 'top'}
          typed={typed && reply == null}
          style={bubble === 'beside' ? styles.besideBubble : undefined}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  beside: { flexDirection: 'row', alignItems: 'center', gap: v3Space.md },
  besideBubble: { flex: 1 },
  /** Room under it for the sheet that rises behind the mascot's feet. */
  beforeBubble: { flex: 1, marginBottom: v3Space.xl },
  stacked: { alignItems: 'center', gap: v3Space.md },
  figure: { alignItems: 'center', justifyContent: 'center' },
  /** Beside a question that may run to four lines: it stands at the foot of the row, on the sheet. */
  onGround: { alignSelf: 'flex-end' },
  disc: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
});
