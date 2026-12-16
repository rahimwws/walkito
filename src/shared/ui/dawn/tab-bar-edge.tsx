import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fonts } from '@/shared/config';
import { useTabBarClearance } from '@/shared/lib/tab-bar';

export function TabStatusEdge({ offset, title, immersive = false }: {
  offset?: SharedValue<number>;
  title: string;
  immersive?: boolean;
}) {
  const { top } = useSafeAreaInsets();
  const cover = useAnimatedStyle(() => ({
    opacity: immersive && offset ? Math.max(0, Math.min(1, offset.value / 12)) : 1,
  }));
  const compact = useAnimatedStyle(() => ({
    opacity: Math.max(0, Math.min(1, ((offset?.value ?? 0) - 44) / 20)),
  }));
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.status}>
      <Animated.View style={[styles.backing, { height: top }, cover]} />
      <Animated.View style={[styles.backing, styles.compact, compact]}>
        <Text style={styles.title} numberOfLines={1} maxFontSizeMultiplier={1.35}>{title}</Text>
      </Animated.View>
    </View>
  );
}

export function TabBarEdge() {
  const height = useTabBarClearance();
  return <View pointerEvents="none" style={[styles.backing, styles.bottom, { height: height + 16 }]} />;
}

const styles = StyleSheet.create({
  status: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 1 },
  backing: { backgroundColor: colors.bg },
  compact: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 20, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.separator },
  title: { ...fonts.semibold(17), color: colors.text, textAlign: 'center' },
  bottom: { flexShrink: 0, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.separator },
});
