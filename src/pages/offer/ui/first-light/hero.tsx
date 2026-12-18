import { useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { SoftArt } from '@/features/onboarding-offer';

import { checkout } from './palette';

export function CheckoutHero({ discount, paused, active }: { discount: boolean; paused: boolean; active: boolean }) {
  const { height: screen, width: window } = useWindowDimensions();
  const [bounds, setBounds] = useState({ width: window, height: 0 });
  const { width, height } = bounds;
  const figure = height * (discount ? 0.92 : 0.8);
  return (
    <View style={[s.hero, { height: Math.min(discount ? 220 : 236, Math.max(96, screen - 620)) }]}
      onLayout={({ nativeEvent: { layout } }) => setBounds({ width: layout.width, height: layout.height })}
      pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {height > 0 && (
        <>
          {!discount && (
            <View style={[s.scene, { bottom: height * 0.042 }, paused && s.haze]}>
              <SoftArt name="scene" width={width} height={height * 0.776} fit="cover" active={active} />
            </View>
          )}
          {(discount || paused) && (
            <View style={[s.shadow, { width: figure * (discount ? 0.8 : 1.1), bottom: height * (discount ? 0.11 : 0.22) }]} />
          )}
          <View style={{ marginTop: discount ? 0 : height * 0.038 }}>
            <SoftArt name={discount ? 'gift' : paused ? 'morning' : 'walk'} width={width} height={figure} active={active} />
          </View>
        </>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  hero: { alignItems: 'center', overflow: 'hidden', flexShrink: 1, minHeight: 96 },
  scene: { position: 'absolute' },
  haze: { opacity: 0.08, filter: 'blur(18px)' },
  shadow: { position: 'absolute', height: 4, borderRadius: 100, boxShadow: `0 0 15px 5px ${checkout.shadow}` },
});
