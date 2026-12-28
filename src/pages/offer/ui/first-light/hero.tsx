import { useState } from 'react';
import { Image, StyleSheet, View, useWindowDimensions } from 'react-native';

import { GiftArt } from '@/features/onboarding-offer';
import { ROUTINE_STILLS } from '@/shared/config';

import { checkout } from './palette';

export function CheckoutHero({ discount, scene, active, availableHeight }: {
  discount: boolean; scene: string; active: boolean; availableHeight?: number;
}) {
  const { height: screen, width: window } = useWindowDimensions();
  const [{ width, height }, setBounds] = useState({ width: window, height: 0 });
  const picture = ROUTINE_STILLS[`${scene}_wide`] ?? ROUTINE_STILLS[scene] ?? ROUTINE_STILLS.post_run_wide;
  return (
    <View style={[s.hero, { height: Math.max(96, Math.min(discount ? 220 : 236, screen - 620, availableHeight ?? screen)) }]}
      onLayout={({ nativeEvent: { layout } }) => setBounds({ width: layout.width, height: layout.height })}
      pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {!discount ? (
        <Image source={picture} style={s.scene} resizeMode="cover" accessible={false} />
      ) : height > 0 && (
        <>
          <View style={[s.shadow, { width: height * 0.64, bottom: height * 0.11 }]} />
          <View style={{ marginTop: height * 0.065 }}>
            <GiftArt width={width} height={height * 0.8} active={active} />
          </View>
        </>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  hero: { backgroundColor: checkout.plate, alignItems: 'center', overflow: 'hidden', flexShrink: 1, minHeight: 96 },
  scene: { width: '100%', height: '100%' },
  shadow: { position: 'absolute', height: 9, borderRadius: '50%', backgroundColor: checkout.shadow },
});
