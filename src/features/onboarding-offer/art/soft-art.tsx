import { Canvas, Group, Image, Path } from '@shopify/react-native-skia';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useDerivedValue } from 'react-native-reanimated';

import { clamp, ease, fitArt, type ArtName } from './geometry';
import { useEntrance, useMotion, usePose } from './motion';
import { registrations } from './registrations';
import { Illustration, StaticLayers, useTexture, type Progress } from './texture';

type Props = {
  name: ArtName;
  width: number;
  height: number;
  fit?: 'cover' | 'contain';
  mirror?: boolean;
  active?: boolean;
  progress?: Progress;
  trace?: boolean;
};

const durations = {
  scene: 1800, walk: 1900, seat: 1900, morning: 1900, raise: 1900,
  toe: 650, gift: 420, bunion: 180, map: 0, rig: 0, ball: 0, stretch: 0,
};

const { archStart, archControl, archEnd } = registrations.stretch.landmarks;
const tracePath = `M${archStart} Q${archControl} ${archEnd}`;
const [cloudX, cloudY, cloudW, cloudH] = registrations.scene.parts[1].rect;

function Comparison({ width, height, active = true }: Props) {
  const { visible, reduced } = useMotion(active);
  const time = useEntrance(durations.bunion, true, visible, reduced);
  const fade = useAnimatedStyle(() => ({ opacity: ease(time.value / 180) }));
  const { scale, x, y } = fitArt('bunion', width, height, false, false);
  return (
    <Animated.View pointerEvents="none" style={[{ width, height }, fade]}>
      <StaticLayers name="bunion" x={x} y={y} scale={scale} />
    </Animated.View>
  );
}

function Artwork({ name, width, height, fit, mirror, active = true, progress, trace }: Props) {
  const texture = useTexture(name);
  const { visible, reduced } = useMotion(active);
  const time = useEntrance(durations[name], !!texture, visible, reduced || texture?.registered === false);
  const pose = usePose(progress, visible, 1);
  const { scale, transform, x, y } = fitArt(name, width, height, fit === 'cover', !!mirror);
  const anchor = registrations[name].parts[0].pivot;
  const breath = name === 'walk' || name === 'seat' || name === 'morning' || name === 'raise';
  const field = breath || name === 'stretch' || name === 'toe' || name === 'gift' ? name : null;
  const top = breath ? Math.ceil(0.009 * height) : 0;
  const side = name === 'walk' ? 10 : 0;
  const motion = useDerivedValue(() => {
    if (reduced) return 0;
    if (name === 'stretch') return 1 - clamp(pose.value);
    if (name === 'toe') return 1 - ease(time.value / 650);
    if (name === 'gift') return -2 * (1 - ease(time.value / 420)) / scale;
    return Math.sin(Math.PI * clamp((time.value - 300) / 1600)) ** 2;
  });
  const entrance = useDerivedValue(() => {
    if (name === 'walk') {
      const remaining = 1 - ease(time.value / 640);
      return [{ translateX: -10 * remaining / scale }, { scale: 1 - 0.044 * remaining }];
    }
    if (name === 'scene') return [{ scale: 1 + 0.035 * (1 - ease(time.value / 1800)) }];
    if (name === 'gift') return [{ scale: 0.96 + 0.04 * ease(time.value / 300) }];
    return [{ scale: 1 }];
  });
  const cloudLeft = useDerivedValue(() => cloudX - 6 * (1 - ease(time.value / 1800)) / scale);
  const traceOpacity = useDerivedValue(() => clamp(pose.value));

  if (texture === undefined) {
    return (
      <View pointerEvents="none" style={{ width, height, overflow: 'hidden', transform: [{ scaleX: mirror ? -1 : 1 }] }}>
        <StaticLayers name={name} x={x} y={y} scale={scale} />
      </View>
    );
  }

  return (
    <View style={{ width, height }} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Canvas
        style={{ position: 'absolute', top: -top, left: -side, width: width + 2 * side, height: height + top }}
        colorSpace="srgb"
      >
        {texture && (
          <Group transform={[{ translateX: side }, { translateY: top }, ...transform]}>
            <Group origin={{ x: anchor[0], y: anchor[1] }} transform={entrance}>
              <Illustration texture={texture} field={reduced ? null : field} amount={motion} />
              {texture.cloud && (
                <Image image={texture.cloud} x={cloudLeft} y={cloudY} width={cloudW} height={cloudH} />
              )}
              {name === 'stretch' && trace && (
                <Group opacity={traceOpacity} style="stroke" strokeCap="round">
                  <Path path={tracePath} color="#FFFFFF" strokeWidth={7 / scale} />
                  <Path path={tracePath} color="#5940C7" strokeWidth={4 / scale} />
                </Group>
              )}
            </Group>
          </Group>
        )}
      </Canvas>
    </View>
  );
}

export function SoftArt(props: Props) {
  if (props.width <= 0 || props.height <= 0) return null;
  if (props.name === 'bunion') return <Comparison {...props} />;
  return <Artwork key={props.name} {...props} />;
}
