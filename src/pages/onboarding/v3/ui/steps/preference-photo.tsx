import { BlurView } from 'expo-blur';
import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SoftArt } from '@/features/onboarding-offer';

export function PreferencePhoto() {
  const { top } = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [height, setHeight] = useState(0);
  const headroom = top + 60;
  const figure = Math.min(width * 0.805, Math.max(0, height - headroom) * 0.79);
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      onLayout={({ nativeEvent }) => setHeight(nativeEvent.layout.height)}
      style={[s.hero, { minHeight: headroom + 140 }]}>
      {height > 0 && (
        <>
          <View style={s.landscape}>
            <SoftArt name="scene" width={width} height={height} fit="cover" />
            {process.env.EXPO_OS === 'ios' && <BlurView intensity={100} style={StyleSheet.absoluteFill} />}
          </View>
          <View style={s.fade} />
          <View style={[s.figure, { bottom: (height - headroom - figure) * 0.95 }]}>
            <View style={s.shadow} />
            <SoftArt name="morning" width={width * 0.76} height={figure} />
          </View>
        </>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  hero: {
    flex: 1, alignItems: 'center', overflow: 'hidden', backgroundColor: '#393051',
    experimental_backgroundImage: 'radial-gradient(ellipse 94% 74% at 29% 65%, #FFE1AC, #AC8FBA 55%, #393051)',
  },
  landscape: { ...StyleSheet.absoluteFill, opacity: 0.32, filter: process.env.EXPO_OS === 'android' ? [{ blur: 18 }] : undefined },
  fade: { ...StyleSheet.absoluteFill, experimental_backgroundImage: 'linear-gradient(180deg, #0E0B1500 68%, #0E0B15 94%)' },
  figure: { position: 'absolute' },
  shadow: {
    position: 'absolute', width: '110%', left: '-5%', bottom: '-4%', height: '20%',
    experimental_backgroundImage: 'radial-gradient(ellipse at center, #2A102B88, #2A102B00 70%)',
  },
});
