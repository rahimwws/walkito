import { useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { SoftArt } from '@/features/onboarding-offer';

import { checkout } from './palette';

export function CheckoutHero({ discount, paused, active, availableHeight }: {
  discount: boolean; paused: boolean; active: boolean; availableHeight?: number;
}) {
  const { height: screen, width: window } = useWindowDimensions();
  const [bounds, setBounds] = useState({ width: window, height: 0 });
  const { width, height } = bounds;
  const figure = height * (discount ? 0.8 : 0.81);
  return (
    <View style={[s.hero, { height: Math.max(96, Math.min(discount ? 220 : 236, screen - 620, availableHeight ?? screen)) }]}
      onLayout={({ nativeEvent: { layout } }) => setBounds({ width: layout.width, height: layout.height })}
      pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {height > 0 && (
        <>
          {!discount && (
            <View style={[s.scene, { bottom: 0 }, paused && s.haze]}>
              <SoftArt name="scene" width={width} height={height * 0.918} fit="cover" active={active} />
            </View>
          )}
          {(discount || paused) && (
            <View style={[s.shadow, { width: figure * (discount ? 0.8 : 1.1), bottom: height * (discount ? 0.11 : 0.22) }]} />
          )}
          <View style={{ marginTop: height * (discount ? 0.065 : 0.045) }}>
            <SoftArt name={discount ? 'gift' : paused ? 'morning' : 'walk'} width={width} height={figure} active={active} />
          </View>
        </>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  hero: { backgroundColor: checkout.plate, alignItems: 'center', overflow: 'hidden', flexShrink: 1, minHeight: 96 },
  scene: { position: 'absolute' },
  haze: { opacity: 0.09 },
  shadow: { position: 'absolute', height: 9, borderRadius: '50%', backgroundColor: checkout.shadow },
});
