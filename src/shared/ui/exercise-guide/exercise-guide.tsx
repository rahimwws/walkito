import { Canvas, Image as Frame, Skia, type SkImage, type Video } from '@shopify/react-native-skia';
import { Asset } from 'expo-asset';
import { useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, AppState, Image, Platform, StyleSheet, View } from 'react-native';
import { useFrameCallback, useReducedMotion, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';

import { stepsFor } from '@/shared/config';
import { mirroredFor, type ExerciseSide } from '@/shared/lib/exercise-side';

import { guideLayout, type GuideFit } from './framing';
import { guides } from './sources';
import { guideFrame, stepAt, type Guide, type Pace } from './timing';

export function guideFor(id: string): Guide | undefined {
  return Platform.OS !== 'web' && Object.hasOwn(guides, id) ? guides[id] : undefined;
}

export function useGuideMotion() {
  const initial = useReducedMotion();
  const [reduced, setReduced] = useState(initial);
  useEffect(() => {
    let current = true;
    const motion = AccessibilityInfo.addEventListener('reduceMotionChanged', (value) => {
      current = false;
      setReduced(value);
    });
    void AccessibilityInfo.isReduceMotionEnabled().then(value => {
      if (current) setReduced(value);
    }).catch(() => {});
    return () => { current = false; motion.remove(); };
  }, []);
  return reduced;
}

type Clock = {
  progress: Pick<SharedValue<number>, 'value'>;
  seconds: number;
  tickMs?: number;
  start?: number;
  pace?: Pace;
};

type Props = {
  id: string;
  guide: Guide;
  width: number;
  height?: number;
  fit?: GuideFit;
  active?: boolean;
  playing?: boolean;
  side?: ExerciseSide;
  clock?: Clock;
  selected?: number | null;
  onStep?: (index: number) => void;
};

const owners = new Set<(owned: boolean) => void>();

function useDecoder(active: boolean) {
  const [owned, setOwned] = useState(false);
  useEffect(() => {
    if (!active) return;
    Array.from(owners).at(-1)?.(false);
    owners.add(setOwned);
    setOwned(true);
    return () => {
      owners.delete(setOwned);
      setOwned(false);
      Array.from(owners).at(-1)?.(true);
    };
  }, [active]);
  return active && owned;
}

export function ExerciseGuide(props: Props) {
  const { id, guide, width, height = Math.round(width * 0.75), fit = 'contain', side, active = true, onStep } = props;
  const focused = useIsFocused();
  const reduced = useGuideMotion();
  const [foreground, setForeground] = useState(AppState.currentState === 'active');
  const elapsed = useSharedValue(0);
  const frame = useSharedValue<SkImage | null>(null);
  const owned = useDecoder(active && focused && foreground && !reduced);
  const drawn = stepsFor(id)?.findLast(step => step.drawnSide === 'left' || step.drawnSide === 'right');
  const flip = drawn && mirroredFor(side, drawn.drawnSide);
  const { left, width: pictureWidth, mode, scaleX } = guideLayout(width, height, fit, guide.edge, flip);
  useEffect(() => {
    const sub = AppState.addEventListener('change', state => setForeground(state === 'active'));
    return () => sub.remove();
  }, []);
  useEffect(() => {
    if (reduced) onStep?.(stepAt(guide.timing, guide.timing.top[0]));
  }, [guide, reduced, onStep]);
  return (
    <View pointerEvents="none" style={{ width, height, backgroundColor: guide.timing.background,
      transform: [{ scaleX }] }}>
      <Image accessible={false} source={reduced ? guide.poster : guide.first} resizeMode={mode}
        style={{ position: 'absolute', left, width: pictureWidth, height }} />
      {!reduced && <Canvas style={StyleSheet.absoluteFill}>
        <Frame image={frame} x={left} y={0} width={pictureWidth} height={height} fit={mode} />
      </Canvas>}
      {owned && <Decoder {...props} elapsed={elapsed} frame={frame} />}
    </View>
  );
}

const android = Platform.OS === 'android';

function Decoder({ guide, elapsed, frame, playing = true, clock, onStep, selected }: Props & {
  elapsed: SharedValue<number>;
  frame: SharedValue<SkImage | null>;
}) {
  const { timing, video } = guide;
  const player = useSharedValue<Video | null>(null);
  const previous = useSharedValue(-1);
  const target = useSharedValue(-1);
  const seekTime = useSharedValue(-1000);
  const cue = useSharedValue(-1);
  const lastTick = useSharedValue(-1);
  const tickTime = useSharedValue(0);
  useEffect(() => {
    let current = true;
    void Asset.fromModule(video).downloadAsync().then(({ localUri }) => {
      if (!current || !localUri) return;
      scheduleOnUI(() => {
        'worklet';
        const movie = Skia.Video(localUri) as Video;
        movie.setVolume(0);
        movie.setLooping(false);
        player.value = movie;
      });
    }).catch(() => {});
    return () => {
      current = false;
      scheduleOnUI(() => {
        'worklet';
        player.value?.pause();
        player.value?.dispose();
        player.value = null;
      });
    };
  }, [player, video]);

  useEffect(() => {
    if (selected != null) elapsed.value = (timing.steps[selected] ?? timing.top[0]) / timing.fps;
  }, [elapsed, selected, timing]);

  useFrameCallback(({ timestamp, timeSincePreviousFrame }) => {
    'worklet';
    const movie = player.value;
    if (!movie) return;
    const fps = timing.fps;
    if (!clock && playing && previous.value >= 0) elapsed.value += (timeSincePreviousFrame ?? 0) / 1000;
    if (clock) {
      const tick = clock.progress.value * clock.seconds - (clock.start ?? 0);
      if (tick !== lastTick.value || !playing) {
        tickTime.value = timestamp;
        lastTick.value = tick;
      }
      if (playing || target.value < 0) elapsed.value = tick + Math.min(clock.tickMs ?? 0, timestamp - tickTime.value) / 1000;
    }
    const seconds = elapsed.value;
    const next = guideFrame(timing, seconds, clock?.pace);
    const timedHold = clock?.pace?.tempo || (clock?.pace?.hold && timing.stay);
    const drifting = timedHold && next >= timing.top[0] - 4 && next <= timing.top[0];
    const still = !playing || drifting || (clock && next === timing.loop[1]);
    const moving = movie.isPlaying();
    if (still && moving) movie.pause();
    if (still && (previous.value === next || (!playing && selected == null && previous.value >= 0))) return;
    if (android && next === target.value && previous.value >= 0 && !still) return;
    const actual = Math.round(movie.currentTime() * fps / 1000);
    const jump = Math.abs(next - actual) > 3 || (still && (next !== actual || target.value < 0));
    if (jump && (timestamp - seekTime.value > 150 || (still && target.value !== next))) {
      movie.seek((next + 0.25) * 1000 / fps);
      seekTime.value = timestamp;
    }
    target.value = next;
    if (!still && !moving) movie.play();
    if (!android && (actual === previous.value || jump)) return;
    const image = movie.nextImage();
    if (!image) return;
    const shown = android ? Math.round(movie.currentTime() * fps / 1000) : actual;
    const copy = android ? image.makeNonTextureImage() : null;
    frame.value?.dispose();
    frame.value = copy ?? image;
    if (copy) image.dispose();
    previous.value = shown;
    const step = stepAt(timing, shown);
    if (onStep && step !== cue.value) {
      cue.value = step;
      scheduleOnRN(onStep, step);
    }
  });
  return null;
}
