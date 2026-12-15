import Moon02Icon from '@hugeicons/core-free-icons/Moon02Icon';
import SmartPhone01Icon from '@hugeicons/core-free-icons/SmartPhone01Icon';
import Sun03Icon from '@hugeicons/core-free-icons/Sun03Icon';
import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, target } from '@/shared/config';
import { useT, type Key } from '@/shared/lib/i18n';
import {
  THEME_PREFERENCES,
  setThemePreference,
  useThemePreference,
  type ThemePreference,
} from '@/shared/lib/theme';

import { Section } from './dawn-list';

const LOOK: Record<ThemePreference, { label: Key; icon: IconSvgElement }> = {
  system: { label: 'settings.appearance.system', icon: SmartPhone01Icon },
  light: { label: 'settings.appearance.light', icon: Sun03Icon },
  dark: { label: 'settings.appearance.dark', icon: Moon02Icon },
};

/**
 * System, Light or Dark: a glyph and a violet tick on the chosen row.
 * Remembered on this phone. Android restarts the app to switch (the colours
 * are resolved once there), so it says so under the list.
 */
export function AppearanceSettings() {
  const t = useT();
  const preference = useThemePreference();

  return (
    <View style={styles.root}>
      <Section title={t('settings.appearance.title')}>
        {THEME_PREFERENCES.map((option) => {
          const selected = option === preference;
          const label = t(LOOK[option].label);
          return (
            <Pressable
              key={option}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={label}
              onPress={() => {
                if (selected) return;
                void Haptics.selectionAsync();
                setThemePreference(option);
              }}
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
              <HugeiconsIcon icon={LOOK[option].icon} size={24} color={colors.text} strokeWidth={1.7} />
              <Text style={styles.label}>{label}</Text>
              <View style={styles.checkSlot}>
                {selected && <HugeiconsIcon icon={Tick02Icon} size={22} color={colors.accent} strokeWidth={2.2} />}
              </View>
            </Pressable>
          );
        })}
      </Section>
      {Platform.OS === 'android' && <Text style={styles.note}>{t('settings.appearance.restart')}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: target.primary, paddingVertical: 12 },
  pressed: { opacity: 0.6 },
  label: { ...fonts.regular(17), color: colors.text, flex: 1 },
  checkSlot: { width: 24, alignItems: 'center' },
  note: { ...fonts.regular(15), color: colors.text2 },
});
