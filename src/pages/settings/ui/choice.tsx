import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, target } from '@/shared/config';

/**
 * A choice of a few answers: hairline-outlined options that wrap onto a
 * second line at large text, the chosen one in the brand violet.
 */
export function Choice<T extends string | number>({
  label,
  options,
  selected,
  onSelect,
}: {
  label: string;
  options: readonly { value: T; label: string }[];
  selected: T | null | readonly T[];
  onSelect: (value: T) => void;
}) {
  const multiple = Array.isArray(selected);
  return (
    <View style={styles.root}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.pills} accessibilityRole={multiple ? undefined : 'radiogroup'} accessibilityLabel={label}>
        {options.map((option) => {
          const on = multiple ? selected.includes(option.value) : option.value === selected;
          const locked = multiple && on && selected.length === 1;
          return (
            <Pressable
              key={String(option.value)}
              accessibilityRole={multiple ? 'checkbox' : 'radio'}
              accessibilityState={multiple ? { checked: on, disabled: locked } : { selected: on }}
              disabled={locked}
              onPress={() => {
                if (!multiple && on) return;
                void Haptics.selectionAsync();
                onSelect(option.value);
              }}
              style={({ pressed }) => [styles.pill, on && styles.pillOn, pressed && styles.pressed]}>
              <Text style={[styles.pillText, on && styles.pillTextOn]}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { paddingVertical: 14, gap: 10 },
  label: { ...fonts.regular(17), color: colors.text },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pill: {
    minHeight: target.min,
    maxWidth: '100%',
    justifyContent: 'center',
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 999,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: colors.separator,
  },
  pillOn: { backgroundColor: colors.accentSoft, borderColor: colors.accent },
  pillText: { ...fonts.regular(17), color: colors.text },
  pillTextOn: { ...fonts.semibold(17), color: colors.accent },
  pressed: { opacity: 0.6 },
});
