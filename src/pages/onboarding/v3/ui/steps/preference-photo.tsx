import { useEffect, type ReactNode } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ROUTINE_STILLS } from '@/shared/config';
import { settle } from '@/shared/lib/motion';
import { ReplayMask } from '@/shared/ui/replay-mask';

import { Header, sheet } from '../question';
import type { V3StepProps } from '../step-props';

export function PreferencePhoto({ page, children }: { page: V3StepProps; children: ReactNode }) {
  const { top, bottom } = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const input = page.step.key === 'name';
  const blurred = page.step.key !== 'notify';
  const reduced = useReducedMotion();
  const zoom = useSharedValue(reduced ? 1 : 1.075);
  useEffect(() => {
    zoom.set(reduced ? 1 : settle(1, 3800));
  }, [reduced, zoom]);
  const motion = useAnimatedStyle(() => ({ transform: [{ scale: zoom.get() * (blurred ? 1.18 : 1) }] }));
  return (
    <ReplayMask style={[sheet.fill, { paddingTop: top }]}>
      <View pointerEvents="none" style={[s.background, { height }]}>
        <Animated.Image
          accessible={false}
          source={input ? ROUTINE_STILLS.first_steps : ROUTINE_STILLS.morning}
          blurRadius={blurred ? 29 : 0}
          style={[s.photo, motion]}
        />
        <View style={[StyleSheet.absoluteFill, blurred ? s.blurShade : s.shade]} />
      </View>
      <View style={s.nav}>
        <Header page={page} />
      </View>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[s.body, { paddingBottom: input ? 16 : Math.max(16, bottom + 8) }]}>
        {children}
      </ScrollView>
    </ReplayMask>
  );
}

const s = StyleSheet.create({
  background: { position: 'absolute', top: 0, width: '100%', overflow: 'hidden', backgroundColor: '#080908' },
  photo: { width: '100%', height: '100%' },
  blurShade: { experimental_backgroundImage: 'linear-gradient(180deg, #15151590, #131418BB)' },
  shade: { experimental_backgroundImage: 'linear-gradient(180deg, #0909075C, #09090700 24%, #05070600 44%, #050706A8 63%, #060806 90%)' },
  nav: { height: 66 },
  body: { flexGrow: 1, paddingHorizontal: 24 },
});
