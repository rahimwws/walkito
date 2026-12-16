import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fonts, v3MaxScale, v3Palette, v3Size, v3Space } from '@/shared/config';

export type V3RadioRowProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  /** A round mark at the right ("choose one") or a square one ("any number"). */
  mark?: 'round' | 'square';
  /** Any number may be chosen, whatever the mark looks like. */
  multi?: boolean;
};

/**
 * One answer as a full-width pill with its mark at the right, the way
 * Headspace asks "Which goals should we work toward together?": the label on
 * the left, a grey empty circle, and a filled one with a tick once chosen.
 */
export function V3RadioRow({ label, selected, onPress, mark = 'round', multi = false }: V3RadioRowProps) {
  return (
    <Pressable
      accessibilityRole={mark === 'round' && !multi ? 'radio' : 'checkbox'}
      accessibilityState={{ selected, checked: selected }}
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}
      style={({ pressed }) => [styles.row, selected && styles.rowOn, pressed && styles.pressed]}>
      <Text style={styles.label} maxFontSizeMultiplier={v3MaxScale.body}>
        {label}
      </Text>
      <View style={[styles.mark, mark === 'square' && styles.markSquare, selected && styles.markOn]}>
        {selected && <HugeiconsIcon icon={Tick02Icon} size={16} color={v3Palette.onViolet} strokeWidth={3} />}
      </View>
    </Pressable>
  );
}

const MARK = 24;

const styles = StyleSheet.create({
  row: {
    minHeight: v3Size.target + 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: v3Space.md,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: v3Palette.line,
  },
  rowOn: { borderBottomColor: v3Palette.violet },
  pressed: { opacity: 0.7, transform: [{ scale: 0.98 }] },
  label: { ...fonts.medium(17, -0.22), flex: 1, color: v3Palette.ink },
  mark: { width: MARK, height: MARK, borderRadius: MARK / 2, borderWidth: 1.6, borderColor: v3Palette.markRing, alignItems: 'center', justifyContent: 'center' },
  markSquare: { borderRadius: 8 },
  markOn: { backgroundColor: v3Palette.violet, borderColor: v3Palette.violet },
});
