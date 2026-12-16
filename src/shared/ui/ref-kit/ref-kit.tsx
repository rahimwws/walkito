import ArrowLeft01Icon from '@hugeicons/core-free-icons/ArrowLeft01Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { colors, derive, fonts } from '@/shared/config';
import { mix } from '@/shared/lib/color';
import { useT } from '@/shared/lib/i18n';
import { useTokens } from '@/shared/lib/theme';
import { FluentIcon, type FluentName } from '@/shared/ui/fluent-icon';

/**
 * The pieces of Alan's pain check, measured off its screens at 393 pt wide:
 * 16 pt sides, a 4 pt line, a 40 pt back square, a 26 pt title, 70 pt answer
 * rows 18 pt apart, a 56 pt button.
 */
export const SIDE = 16;

export function SlabButton({ label, onPress, style }: { label: string; onPress: () => void; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}
      style={({ pressed }) => [styles.slab, pressed && styles.pressed, style]}>
      <Text style={styles.slabLabel} numberOfLines={1} maxFontSizeMultiplier={1.4}>
        {label}
      </Text>
    </Pressable>
  );
}

/** A 40 pt white square with a hairline: Alan's back button, and the profile one. */
export function Square({ label, onPress, children }: { label: string; onPress: () => void; children: ReactNode }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}
      style={({ pressed }) => [styles.square, pressed && styles.pressed]}>
      {children}
    </Pressable>
  );
}

export function BackSquare({ onPress }: { onPress: () => void }) {
  const t = useT();
  return (
    <Square label={t('common.back')} onPress={onPress}>
      <HugeiconsIcon icon={ArrowLeft01Icon} size={20} color={colors.text2} strokeWidth={2} />
    </Square>
  );
}

/** Alan's "Skip": violet words at the top right. */
export function SkipLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <View style={styles.skipRow}>
      <Pressable
        accessibilityRole="button"
        hitSlop={12}
        onPress={() => {
          void Haptics.selectionAsync();
          onPress();
        }}>
        <Text style={styles.skip} maxFontSizeMultiplier={1.4}>
          {label}
        </Text>
      </Pressable>
    </View>
  );
}

/** The thin line along the top of a question. */
export function TopLine({ fraction }: { fraction: number }) {
  return (
    <View style={styles.track} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={[styles.fill, { width: `${Math.round(Math.min(1, Math.max(0, fraction)) * 100)}%` }]} />
    </View>
  );
}

export function Heading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.heading}>
      <Text style={styles.title} accessibilityRole="header" maxFontSizeMultiplier={1.3}>
        {title}
      </Text>
      {subtitle != null && (
        <Text style={styles.subtitle} maxFontSizeMultiplier={1.3}>
          {subtitle}
        </Text>
      )}
    </View>
  );
}

/** One answer: a white row with a hairline, a drawing and the words. One tap answers. */
export function ChoiceRow({ icon, label, selected, onPress }: { icon: FluentName; label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}
      style={({ pressed }) => [styles.row, selected && styles.rowOn, pressed && styles.rowPressed]}>
      <FluentIcon name={icon} size={30} />
      <Text style={styles.rowLabel} maxFontSizeMultiplier={1.4}>
        {label}
      </Text>
    </Pressable>
  );
}

/**
 * Alan's wash: the page's own colour at the top fading into a pale tint of the
 * accent. `from` is where the tint starts, as a fraction of the height.
 */
export function Wash({ from = 0, strength = 1, top = false, start = 0 }: { from?: number; strength?: number; top?: boolean; start?: number }) {
  const tokens = useTokens();
  const surface = tokens.colors.surface;
  const tint = mix(surface, tokens.colors.accent, 0.2);
  const page = start > 0 ? mix(surface, tokens.colors.accent, 0.2 * start) : surface;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id="wash" x1="0" y1="0" x2="0" y2="1">
            <Stop offset={0} stopColor={top ? tint : page} stopOpacity={top ? strength : 1} />
            <Stop offset={from} stopColor={page} stopOpacity={1} />
            <Stop offset={1} stopColor={top ? page : tint} stopOpacity={top ? 1 : strength} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width="100%" height="100%" fill={page} />
        <Rect x={0} y={0} width="100%" height="100%" fill="url(#wash)" />
      </Svg>
    </View>
  );
}

/** Alan's hairline: the accent, barely. */
const HAIRLINE = derive(colors.surface, (hex, scheme) => mix(hex, scheme === 'dark' ? '#FFFFFF' : '#5940C7', scheme === 'dark' ? 0.12 : 0.09));
const SHADOW = '0 2px 8px rgba(64, 48, 140, 0.06)';

const styles = StyleSheet.create({
  slab: {
    height: 56,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  slabLabel: { ...fonts.semibold(19), color: colors.onAccent },
  pressed: { opacity: 0.75 },
  skipRow: { height: 44, paddingHorizontal: SIDE, flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center' },
  skip: { ...fonts.semibold(17), color: colors.accent },
  square: {
    width: 40,
    height: 40,
    borderRadius: 13,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: HAIRLINE,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: SHADOW,
  },
  track: { height: 4, borderRadius: 2, backgroundColor: colors.accentSoft, overflow: 'hidden' },
  fill: { height: 4, borderRadius: 2, backgroundColor: colors.accent },
  heading: { gap: 8 },
  title: { ...fonts.semibold(26, -0.2), lineHeight: 32, color: colors.text },
  subtitle: { ...fonts.regular(17), lineHeight: 24, color: colors.text2 },
  row: {
    minHeight: 70,
    paddingVertical: 15,
    paddingLeft: 20,
    paddingRight: 18,
    borderRadius: 18,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: HAIRLINE,
    backgroundColor: colors.surface,
    boxShadow: SHADOW,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
  },
  rowOn: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  rowPressed: { opacity: 0.8 },
  rowLabel: { ...fonts.medium(17), lineHeight: 24, color: colors.text, flex: 1 },
});
