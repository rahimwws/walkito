import { Canvas, Group, Image, Oval } from '@shopify/react-native-skia';
import { PixelRatio, View } from 'react-native';
import { useDerivedValue } from 'react-native-reanimated';

import { contactHeight, demoLayout, excursion, type DemoKind } from './geometry';
import { useMotion, usePose } from './motion';
import { registrations } from './registrations';
import { Illustration, StaticLayers, useTexture, type Progress } from './texture';

type Props = {
  width: number;
  height: number;
  kind: DemoKind;
  progress: Progress;
};

function Demo({ width, height, kind, progress }: Props) {
  const foot = useTexture('rig');
  const rolling = kind === 'roll';
  const ball = useTexture(rolling ? 'ball' : null);
  const { visible, reduced } = useMotion(true);
  const pose = usePose(progress, visible, 0);
  const { left, scale, radius, ground, footTop, ballX, ballY, travel } = demoLayout(kind, width, height);
  const compression = 0.5 / PixelRatio.get();
  const [cx, cy] = registrations.ball.landmarks.center;
  const [w, h] = registrations.ball.canvas;
  const registered = !!foot?.registered && (!rolling || !!ball?.registered);
  const amount = useDerivedValue(() =>
    registered ? excursion(kind, reduced ? Math.round(pose.value) : pose.value) : 0,
  );
  const footTransform = useDerivedValue(() => {
    if (!rolling) return [{ translateX: left }, { translateY: footTop }, { scale }];
    const q = amount.value;
    return [
      { translateX: left + travel * q },
      { translateY: ballY - contactHeight(q) * scale + compression },
      { scale },
    ];
  });
  const ballTransform = useDerivedValue(() => {
    const offset = travel * amount.value / 2;
    return [{ translateX: ballX + offset }, { translateY: ballY }, { rotate: offset / radius }];
  });
  const shadowLeft = useDerivedValue(() => ballX + travel * amount.value / 2 - 1.24 * radius);
  if (foot === undefined || ball === undefined) {
    return (
      <View pointerEvents="none" style={{ width, height, overflow: 'hidden' }}>
        {rolling && (
          <StaticLayers name="ball" x={ballX - radius} y={ballY - radius} scale={radius * 2 / registrations.ball.canvas[0]} />
        )}
        <StaticLayers name="rig" x={left} y={rolling ? ballY - contactHeight(0) * scale : footTop} scale={scale} />
      </View>
    );
  }
  return (
    <Canvas
      style={{ width, height }}
      pointerEvents="none"
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      colorSpace="srgb"
    >
      {foot && (!rolling || ball) && (
        <>
          {ball && (
            <>
              <Oval x={shadowLeft} y={ground - 2} width={2.48 * radius} height={4} color="#48302A14" />
              <Group transform={ballTransform}>
                <Image image={ball.image} x={-2 * radius * cx / w} y={-2 * radius * cy / h}
                  width={radius * 2} height={radius * 2} fit="fill" />
              </Group>
            </>
          )}
          <Group transform={footTransform}>
            <Illustration texture={foot} field={kind} amount={amount} />
          </Group>
        </>
      )}
    </Canvas>
  );
}

export function FootDemo(props: Props) {
  if (props.width <= 0 || props.height <= 0) return null;
  return <Demo key={props.kind} {...props} />;
}
