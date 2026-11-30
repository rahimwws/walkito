import MaskedViewBase from '@react-native-masked-view/masked-view';
import { useEffect, useState, type ComponentType, type ReactElement, type ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { classicFonts as fonts } from '@/shared/config';

/** The package's class types predate React 19's JSX types. */
const MaskedView = MaskedViewBase as unknown as ComponentType<{
  style?: StyleProp<ViewStyle>;
  maskElement: ReactElement;
  children?: ReactNode;
}>;

const GOLD = 'linear-gradient(90deg, #B9822A 0%, #E9C46A 28%, #FFF0BF 50%, #E9C46A 72%, #B9822A 100%)';
const SHINE = 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.6) 50%, rgba(255,255,255,0) 100%)';

/** Gold type with a slow glint across it: the first session's eyebrow. */
export function GoldText({ children, style }: { children: string; style?: StyleProp<ViewStyle> }) {
  const reduced = useReducedMotion();
  const [width, setWidth] = useState(0);
  const x = useSharedValue(0);
  useEffect(() => {
    if (reduced || width === 0) return;
    x.value = 0;
    x.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1600, easing: Easing.inOut(Easing.quad), reduceMotion: ReduceMotion.System }),
        withDelay(2400, withTiming(0, { duration: 0 })),
      ),
      -1,
    );
  }, [reduced, width, x]);
  const band = Math.max(50, width * 0.3);
  const glint = useAnimatedStyle(() => ({ transform: [{ translateX: -band + x.value * (width + band) }] }));

  const label = (
    <Text style={styles.gold} numberOfLines={1}>
      {children}
    </Text>
  );
  return (
    <View
      style={[styles.goldWrap, style]}
      accessible
      accessibilityRole="header"
      accessibilityLabel={children}
      onLayout={(event) => setWidth(Math.round(event.nativeEvent.layout.width))}>
      <View style={styles.hidden}>{label}</View>
      <MaskedView style={StyleSheet.absoluteFill} maskElement={label}>
        <View style={[StyleSheet.absoluteFill, { experimental_backgroundImage: GOLD }]} />
        {!reduced && <Animated.View style={[styles.glint, { width: band, experimental_backgroundImage: SHINE }, glint]} />}
      </MaskedView>
    </View>
  );
}

const styles = StyleSheet.create({
  goldWrap: { alignSelf: 'flex-start' },
  hidden: { opacity: 0 },
  gold: { ...fonts.heavy(13, 1.4), textTransform: 'uppercase', color: '#000000' },
  glint: { position: 'absolute', top: 0, bottom: 0 },
});
