import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SoftArt } from '@/features/onboarding-offer';

export function PreferencePhoto() {
  const { top } = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [height, setHeight] = useState(0);
  const headroom = top + 60;
  const figure = Math.min(width * 0.87, Math.max(0, height - headroom) * 0.90);
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      onLayout={({ nativeEvent }) => setHeight(nativeEvent.layout.height)}
      style={[s.hero, { minHeight: headroom + 140 }]}>
      {height > 0 && (
        <>
          <View style={[s.figure, { bottom: (height - headroom - figure) * 0.95 }]}>
            <SoftArt name="morning" width={width * 0.76} height={figure} />
          </View>
          <View style={s.fade} />
        </>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  hero: { flex: 1, alignItems: 'center', overflow: 'hidden', backgroundColor: '#F8F2ED' },
  fade: { ...StyleSheet.absoluteFill, experimental_backgroundImage: 'linear-gradient(180deg, transparent 69%, #0E0B15 100%)' },
  figure: { position: 'absolute' },
});
