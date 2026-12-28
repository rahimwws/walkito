import PencilEdit02Icon from '@hugeicons/core-free-icons/PencilEdit02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';

import { ZONE_LABEL_KEYS } from '@/entities/leg-zone';
import { colors, fonts, v3MaxScale } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { useSingleColumn } from '@/shared/lib/single-column';

import { useZones } from '@/features/next-session/zones';

export function SelectedArea() {
  const stacked = useSingleColumn();
  const router = useRouter();
  const t = useT();
  const location = useZones().map((zone) => t(ZONE_LABEL_KEYS[zone])).join(', ') || t('home.whereItHurts');
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={location}
      onPress={() => router.push({ pathname: '/relief/where', params: { edit: '1' } })}
      style={({ pressed }) => [s.button, pressed && s.pressed]}>
      <Text maxFontSizeMultiplier={v3MaxScale.button} style={s.label} numberOfLines={stacked ? undefined : 2}>{location}</Text>
      <HugeiconsIcon icon={PencilEdit02Icon} size={17} color={colors.text2} />
    </Pressable>
  );
}

const s = StyleSheet.create({
  button: { flexDirection: 'row', alignItems: 'center', gap: 7, minHeight: 44, flexShrink: 1 },
  label: { ...fonts.medium(17), color: colors.text2, flexShrink: 1 },
  pressed: { opacity: 0.7 },
});
