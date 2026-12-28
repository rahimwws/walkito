import { Canvas, Group } from '@shopify/react-native-skia';
import { View } from 'react-native';
import { useDerivedValue } from 'react-native-reanimated';

import { ease, fitArt } from './geometry';
import { useEntrance, useMotion } from './motion';
import { registrations } from './registrations';
import { Illustration, StaticLayers, useTexture } from './texture';

export function GiftArt({ width, height, active }: { width: number; height: number; active: boolean }) {
  const texture = useTexture();
  const { visible, reduced } = useMotion(active);
  const time = useEntrance(420, !!texture, visible, reduced || texture?.registered === false);
  const { scale, transform, x, y } = fitArt('gift', width, height, false, false);
  const anchor = registrations.gift.parts[0].pivot;
  const motion = useDerivedValue(() => reduced ? 0 : -2 * (1 - ease(time.value / 420)) / scale);
  const entrance = useDerivedValue(() => [{ scale: 0.96 + 0.04 * ease(time.value / 300) }]);

  return (
    <View style={{ width, height }} pointerEvents="none">
      {texture === undefined ? <StaticLayers x={x} y={y} scale={scale} /> : texture && (
        <Canvas style={{ width, height }} colorSpace="srgb">
          <Group transform={transform}>
            <Group origin={{ x: anchor[0], y: anchor[1] }} transform={entrance}>
              <Illustration texture={texture} field={reduced ? null : 'gift'} amount={motion} />
            </Group>
          </Group>
        </Canvas>
      )}
    </View>
  );
}
