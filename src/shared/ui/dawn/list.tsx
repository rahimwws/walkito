import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { Children, isValidElement, type ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  Switch,
  Text,
  View,
  useWindowDimensions,
  type AccessibilityRole,
  type ColorValue,
} from 'react-native';

import { colors, fonts, target } from '@/shared/config';

const LARGE_TEXT = 1.6;

/** A group of rows under a bold title: no card, a hairline between rows. */
export function Section({ title, children }: { title?: string; children: ReactNode }) {
  const rows = Children.toArray(children).filter(isValidElement);
  if (rows.length === 0) return null;
  return (
    <View style={styles.section}>
      {title != null && (
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
      )}
      <View>
        {rows.map((row, index) => (
          <View key={row.key ?? index}>
            {index > 0 && <View style={styles.rule} />}
            {row}
          </View>
        ))}
      </View>
    </View>
  );
}

export type RowProps = {
  icon?: IconSvgElement;
  label: string;
  hint?: string;
  value?: string;
  accessory?: ReactNode;
  labelColor?: ColorValue;
  onPress?: () => void;
  role?: AccessibilityRole;
  trailingIcon?: IconSvgElement;
  expanded?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
};

/**
 * One unboxed row: a quiet glyph, the label with its muted line under it, and
 * a value, chevron or control at the right. At large text the control drops
 * under the words so the label keeps the whole width.
 */
export function Row({
  icon,
  label,
  hint,
  value,
  accessory,
  labelColor,
  onPress,
  role = 'button',
  trailingIcon = ArrowRight01Icon,
  expanded,
  disabled = false,
  accessibilityLabel,
  accessibilityHint,
}: RowProps) {
  const large = useWindowDimensions().fontScale >= LARGE_TEXT;
  const chevron =
    onPress != null && accessory == null ? (
      <HugeiconsIcon icon={trailingIcon} size={20} color={colors.text3} strokeWidth={1.8} />
    ) : null;
  const words = (
    <View style={styles.text}>
      <Text style={[styles.label, labelColor != null && { color: labelColor }, disabled && styles.off]}>{label}</Text>
      {hint != null && <Text style={styles.hint}>{hint}</Text>}
      {large && value != null && <Text style={styles.hint}>{value}</Text>}
    </View>
  );
  const glyph =
    icon != null ? (
      <View style={styles.glyph} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <HugeiconsIcon icon={icon} size={24} color={labelColor ?? colors.text} strokeWidth={1.7} />
      </View>
    ) : null;
  const body = (
    <>
      <View style={[styles.main, large && styles.mainLarge]}>
        {glyph}
        {words}
        {!large && value != null && <Text style={styles.value}>{value}</Text>}
        {!large && accessory != null && <View style={styles.accessory}>{accessory}</View>}
        {chevron}
      </View>
      {large && accessory != null && <View style={styles.accessoryLarge}>{accessory}</View>}
    </>
  );

  if (onPress == null) {
    return (
      <View style={styles.row} accessible={accessory == null}>
        {body}
      </View>
    );
  }
  return (
    <Pressable
      accessibilityRole={role}
      accessibilityLabel={accessibilityLabel ?? (hint != null ? label + ', ' + hint : label)}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled, expanded }}
      disabled={disabled}
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      {body}
    </Pressable>
  );
}

/** A row whose control is a switch. The whole row names it for VoiceOver. */
export function SwitchRow({
  icon,
  label,
  value,
  disabled,
  onChange,
}: {
  icon?: IconSvgElement;
  label: string;
  value: boolean;
  disabled?: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <Row
      icon={icon}
      label={label}
      disabled={disabled}
      accessory={
        <Switch
          value={value}
          disabled={disabled}
          trackColor={{ true: colors.accent }}
          thumbColor="#FFFFFF"
          accessibilityLabel={label}
          onValueChange={(on) => {
            void Haptics.selectionAsync();
            onChange(on);
          }}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  section: { gap: 4 },
  title: { ...fonts.bold(22, -0.45), color: colors.text },
  rule: { height: StyleSheet.hairlineWidth, backgroundColor: colors.separator },
  row: { minHeight: target.primary, paddingVertical: 12, justifyContent: 'center', gap: 8 },
  main: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  mainLarge: { alignItems: 'flex-start' },
  glyph: { width: 28, minHeight: 28, alignItems: 'flex-start', justifyContent: 'center' },
  text: { flex: 1, gap: 2 },
  label: { ...fonts.regular(17), color: colors.text },
  hint: { ...fonts.regular(15), color: colors.text2 },
  value: { ...fonts.regular(17), color: colors.text2, flexShrink: 1, textAlign: 'right', maxWidth: '45%' },
  accessory: { flexShrink: 0 },
  accessoryLarge: { alignSelf: 'flex-start', paddingLeft: 44 },
  off: { color: colors.text3 },
  pressed: { opacity: 0.6 },
});
