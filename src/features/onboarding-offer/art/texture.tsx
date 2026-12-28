import {
  Image, ImageShader, loadData, Rect, Shader, Skia, type SkImage,
} from '@shopify/react-native-skia';
import { useEffect, useMemo, useState } from 'react';
import { Image as Still, StyleSheet, View } from 'react-native';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';

import { makeField, type Field } from './field';
import { registrations } from './registrations';

export type Progress = Pick<SharedValue<number>, 'value'>;
type Texture = { image: SkImage; registered: boolean };

async function compose() {
  const { canvas: [width, height], parts } = registrations.gift;
  const layers = await Promise.all(parts.map(async ({ image, rect }) => {
    const decoded = await loadData(image(), data => Skia.Image.MakeImageFromEncoded(data));
    if (!decoded) throw new Error('art:decode:gift');
    return { decoded, rect };
  }));
  const surface = Skia.Surface.Make(width, height);
  if (!surface) throw new Error('art:surface:gift');
  const canvas = surface.getCanvas();
  canvas.clear(Skia.Color('transparent'));
  let registered = true;
  for (const { decoded, rect: [x, y, w, h] } of layers) {
    if (decoded.width() !== w || decoded.height() !== h) {
      registered = false;
      canvas.drawImageRect(decoded, Skia.XYWHRect(0, 0, decoded.width(), decoded.height()),
        Skia.XYWHRect(x, y, w, h), Skia.Paint());
    } else {
      canvas.drawImage(decoded, x, y);
    }
  }
  const image = surface.makeImageSnapshot();
  surface.dispose();
  return { image, registered };
}

export function useTexture() {
  const [state, setState] = useState<Texture | null | undefined>(null);
  useEffect(() => {
    let live = true;
    void compose().then(texture => {
      if (live) setState(texture);
    }).catch(() => {
      if (live) setState(undefined);
    });
    return () => { live = false; };
  }, []);
  return state;
}

export function StaticLayers({ x, y, scale }: {
  x: number;
  y: number;
  scale: number;
}) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {registrations.gift.parts.map(({ image, rect: [left, top, width, height] }, i) => (
        <Still
          key={i}
          accessible={false}
          source={image()}
          resizeMode="stretch"
          fadeDuration={0}
          style={{
            position: 'absolute', left: x + left * scale, top: y + top * scale,
            width: width * scale, height: height * scale,
          }}
        />
      ))}
    </View>
  );
}

export function Illustration({ texture, field, amount }: {
  texture: Texture;
  field: Field | null;
  amount: Progress;
}) {
  const { image, registered } = texture;
  const warp = useMemo(() => field && registered ? makeField(field) : null, [field, registered]);
  const [dx, dy] = warp?.span ?? [0, 0];
  const uv = warp?.uv;
  const uniforms = useDerivedValue(() => ({
    uv: uv ?? [1, 1],
    amount: [dx * amount.value, dy * amount.value],
  }));
  const width = image.width();
  const height = image.height();
  if (!warp) return <Image image={image} x={0} y={0} width={width} height={height} />;
  const padX = Math.abs(dx);
  const padY = Math.max(Math.abs(dy), field === 'gift' ? height * 0.05 : 0);
  return (
    <Rect x={-padX} y={-padY} width={width + 2 * padX} height={height + 2 * padY}>
      <Shader source={warp.source} uniforms={uniforms}>
        <ImageShader image={image} />
        <ImageShader image={warp.image} tx="clamp" ty="clamp" />
      </Shader>
    </Rect>
  );
}
