import { useEffect, useMemo, type ReactNode } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import {
  Canvas,
  Circle,
  Group,
  Image as Picture,
  Line,
  Path,
  Rect,
  Skia,
  useImage,
  type SkImage,
} from '@shopify/react-native-skia';
import { useAnimatedReaction, useDerivedValue, useSharedValue, type SharedValue } from 'react-native-reanimated';

import { colors, fonts, type ExerciseStep } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';

import { atlasSources } from './atlas-sources';
import {
  cueIndex,
  edgeAt,
  focusAt,
  frameAt,
  guides,
  HEIGHT,
  isMirrored,
  plainArt,
  stageArt,
  WIDTH,
  type Atlas,
  type Lens,
  type Phase,
  type Point,
  type Step,
  type Target,
} from './geometry';

export type MotionClock = {
  progress: Pick<SharedValue<number>, 'value'>;
  window: Point;
  complete?: boolean;
};
export type MotionStageProps = {
  exerciseId: string;
  steps: readonly ExerciseStep[];
  index: number;
  width: number;
  side: Target;
  phase: Phase;
  active: boolean;
  reducedMotion: boolean;
  tempo?: boolean;
  setup?: boolean;
  clock?: MotionClock | null;
  fallback?: ReactNode;
};

type LayerProps = {
  image: SkImage;
  frame: Pick<SharedValue<number>, 'value'>;
  grid: Atlas | null;
  tiled: boolean;
  box: Step['fit'];
};
function Layer({ image, frame, grid, tiled, box: [x, y, w] }: LayerProps) {
  const h = (w * HEIGHT) / WIDTH;
  const cols = grid?.cols ?? 1;
  const rows = grid?.rows ?? 1;
  const left = useDerivedValue(() => cols === 1 ? x : x - (frame.value % cols) * w);
  const top = useDerivedValue(() => rows === 1 ? y : y - Math.floor(frame.value / cols) * h);
  return (
    <Group clip={{ x, y, width: w, height: h }}>
      <Picture
        image={image}
        fit="fill"
        x={tiled ? left : x}
        y={tiled ? top : y}
        width={tiled ? w * cols : w}
        height={tiled ? h * rows : h}
      />
    </Group>
  );
}

function Tracker({ lens, fit, frame }: { lens: Lens; fit: Step['fit']; frame: LayerProps['frame'] }) {
  const { center, radius, track } = lens;
  const target = useDerivedValue(() => focusAt(track!, fit, frame.value));
  const start = useDerivedValue(() => edgeAt(center, radius, target.value));
  return (
    <>
      <Line p1={start} p2={target} strokeWidth={4.4} color="white" />
      <Line p1={start} p2={target} strokeWidth={1.8} color="#8167D3" />
      <Circle c={target} r={7} color="white" />
      <Circle c={target} r={4.4} color="#5838C9" />
    </>
  );
}

function MotionMarker({ step, frame, from, to }: { step: Step; frame: LayerProps['frame']; from: number; to: number }) {
  const arrow = step.marks.find((mark) => mark.kind === 'arrow')?.path;
  const marker = useDerivedValue(() => {
    const t = Math.min(1, Math.max(0, (frame.value - from) / (to - from)));
    const a = arrow?.[0] ?? [0, 0];
    const b = arrow?.[1] ?? a;
    const c = arrow?.[2];
    const u = 1 - t;
    return c
      ? { x: u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], y: u * u * a[1] + 2 * u * t * b[1] + t * t * c[1] }
      : { x: u * a[0] + t * b[0], y: u * a[1] + t * b[1] };
  });
  if (!arrow) return null;
  return (
    <>
      <Circle c={marker} r={8} color="#FFFFFF" />
      <Circle c={marker} r={5.5} color="#2A75D4" />
    </>
  );
}

function Scene({
  step,
  source,
  img,
  atlas,
  grid,
  standby,
  mirror,
  width,
  height,
  phase,
  active,
  clock,
}: {
  step: Step;
  source: number;
  img: SkImage | null;
  atlas: Atlas | null;
  grid: Atlas | null;
  standby: number;
  mirror: boolean;
  width: number;
  height: number;
  phase: Phase;
  active: boolean;
  clock?: MotionClock | null;
}) {
  const [from, to] = atlas && step.motion.type === 'rig' ? step.motion.frames : [standby, standby];
  const [lo, hi] = clock?.window ?? [0, 1];
  const progress = clock?.progress;
  const frame = useSharedValue(from);
  useEffect(() => {
    if (!active && progress && from !== to) frame.value = frameAt(progress.value, lo, hi, from, to);
  }, [active, progress, frame, lo, hi, from, to]);
  useAnimatedReaction(
    () =>
      from === to || phase === 'hold'
        ? from
        : active && progress
          ? frameAt(progress.value, lo, hi, from, to)
          : null,
    (next) => {
      if (next != null) frame.value = next;
    },
  );
  const scale = width / WIDTH;
  const lens = step.lens;
  const cutout = useMemo(() => {
    if (!lens) return null;
    return Skia.PathBuilder.Make().addCircle(lens.center[0], lens.center[1], lens.radius).detach();
  }, [lens]);
  const direction = phase === 'move' && clock?.complete ? 'hold' : phase;
  const paths = useMemo(
    () => guides(step, direction, false, atlas ? 'live' : undefined),
    [step, direction, atlas],
  );
  const background = '#F8F4ED';
  return (
    <View
      pointerEvents="none"
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width, height, overflow: 'hidden', backgroundColor: background }}
    >
      {(!img || phase === 'setup') && (
        <View style={[StyleSheet.absoluteFill, mirror && styles.mirror]}>
          <Image
            key={source}
            source={source}
            resizeMode="stretch"
            fadeDuration={0}
            accessibilityIgnoresInvertColors
            style={{
              position: 'absolute',
              left: step.fit[0] * scale,
              top: step.fit[1] * scale,
              width: step.fit[2] * scale,
              height: step.fit[2] * scale * HEIGHT / WIDTH,
            }}
          />
        </View>
      )}
      {img && (
        <View style={[StyleSheet.absoluteFill, mirror && styles.mirror]}>
          <Canvas style={StyleSheet.absoluteFill}>
            <Group transform={[{ scale }]}>
              <Rect x={0} y={0} width={WIDTH} height={HEIGHT} color={background} />
              <Layer image={img} grid={grid} tiled={!!atlas} box={step.fit} frame={frame} />
              {lens && cutout && (
                <Group clip={cutout}>
                  <Rect x={0} y={0} width={WIDTH} height={HEIGHT} color="#FFFDFA" />
                  <Layer
                    image={img}
                    grid={grid}
                    tiled={!!atlas}
                    frame={frame}
                    box={[
                      lens.center[0] - lens.source[0] * lens.zoom,
                      lens.center[1] - lens.source[1] * lens.zoom,
                      WIDTH * lens.zoom,
                    ]}
                  />
                </Group>
              )}
              {lens?.track && atlas && <Tracker lens={lens} fit={step.fit} frame={frame} />}
              {paths.map(({ d, stroke, strokeWidth, fill, opacity }, i) => (
                <Group key={i} opacity={opacity}>
                  {fill !== 'none' && <Path path={d} color={fill} />}
                  <Path path={d} color={stroke} style="stroke" strokeWidth={strokeWidth} strokeCap="round" strokeJoin="round" />
                </Group>
              ))}
              {atlas && from !== to && phase === 'move' && !clock?.complete && <MotionMarker step={step} frame={frame} from={from} to={to} />}
            </Group>
          </Canvas>
        </View>
      )}
    </View>
  );
}

function PreparedStage({
  exerciseId: id,
  steps,
  side,
  phase,
  width,
  active,
  clock,
  tempo,
  art,
}: MotionStageProps & { art: NonNullable<ReturnType<typeof stageArt>> }) {
  const first = useImage(stageArt(id, 0, 'pose', steps, true)?.image ?? null);
  const second = useImage(stageArt(id, 1, 'pose', steps, true)?.image ?? null);
  const third = useImage(stageArt(id, 2, 'pose', steps, true)?.image ?? null);
  const prepare = art.sheet && (tempo || phase === 'move' || art.atlas);
  const sheet = useImage(prepare ? atlasSources[id] : null);
  const { step } = art;
  const atlas = sheet ? art.atlas : null;
  const still = [first, second, third][step.step - 1];
  return (
    <Scene
      key={side}
      step={step}
      source={art.image}
      img={atlas ? sheet : still}
      atlas={atlas}
      grid={art.sheet}
      standby={art.standby}
      mirror={isMirrored(step, side)}
      width={width}
      height={Math.round(width * 0.75)}
      phase={phase}
      active={active}
      clock={clock}
    />
  );
}

function CueOnly({ steps, index, width }: Pick<MotionStageProps, 'steps' | 'index' | 'width'>) {
  const t = useT();
  return (
    <View style={[styles.cue, { width, minHeight: Math.round(width * 0.75) }]}>
      <Text style={styles.number}>{t('exercises.stepLabel', { n: index + 1, total: steps.length })}</Text>
      <Text style={styles.instruction}>{t(steps[index].cueKey)}</Text>
    </View>
  );
}

export function MotionStage(props: MotionStageProps) {
  const { exerciseId: id, index, width, clock, fallback = null } = props;
  const phase = props.setup && props.phase !== 'rest' ? 'setup' : props.phase;
  if (width <= 0) return null;
  const art = stageArt(id, index, phase, props.steps, props.reducedMotion, clock?.window);
  if (art) return <PreparedStage key={id} {...props} phase={phase} art={art} />;
  const at = cueIndex(id, index, phase);
  if (phase !== 'rest' && props.steps[at]?.image === null) {
    return <CueOnly steps={props.steps} index={at} width={width} />;
  }
  const plain = plainArt(id, index, phase, props.steps, props.side);
  if (!plain) return <>{fallback}</>;
  const height = Math.round(width * 0.75);
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[{ width, height, overflow: 'hidden' }, plain.mirror && styles.mirror]}>
      <Image
        source={plain.image}
        resizeMode="cover"
        accessible={false}
        accessibilityIgnoresInvertColors
        fadeDuration={0}
        style={{ width: width * plain.zoom, height: height * plain.zoom, left: width * plain.left, top: height * plain.top }}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  mirror: { transform: [{ scaleX: -1 }] },
  cue: { justifyContent: 'center', padding: 28, gap: 12, backgroundColor: colors.surface2 },
  number: { ...fonts.semibold(17), color: colors.accent },
  instruction: { ...fonts.bold(26, -0.5), color: colors.text },
});
