import { Canvas, Group, Path } from '@shopify/react-native-skia';
import { memo, useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { Easing, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

const line = 'M120 352C55 241 181 245 164 134C141 -19 324 42 353 161C377 271 248 290 271 363C293 449 170 440 120 352Z';
const ease = Easing.bezier(0.23, 1, 0.32, 1);

function Loop({ index, still }: { index: number; still: boolean }) {
  const end = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    if (!still) end.value = withDelay(index * 14, withTiming(1, { duration: 1100, easing: ease }));
  }, [end, index, still]);
  return (
    <Group origin={{ x: 211, y: 251 }} transform={[{ scale: 1.44 - index * 0.066 }]}>
      <Path path={line} color="#8DF2DD" style="stroke" strokeWidth={0.8} end={end} />
    </Group>
  );
}

export const Contours = memo(function Contours({ map = false, small = false }: { map?: boolean; small?: boolean }) {
  const reduce = useReducedMotion();
  return (
    <Canvas pointerEvents="none" style={[s.trace, map && s.map, small && s.small]}>
      <Group transform={[{ translateY: 8 }, { scale: 495 / 460 }]}>
        {Array.from({ length: 19 }, (_, index) => <Loop key={index} index={index} still={reduce || small} />)}
      </Group>
    </Canvas>
  );
});

const s = StyleSheet.create({
  trace: { position: 'absolute', width: 495, height: 555, right: -196, bottom: -166, opacity: 0.105 },
  map: { right: -65, bottom: -148, opacity: 0.24 },
  small: { right: -117, bottom: -96, opacity: 0.32 },
});
