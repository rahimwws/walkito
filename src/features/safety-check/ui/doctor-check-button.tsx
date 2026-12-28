import { Pressable, StyleSheet, Text } from 'react-native';

import { acknowledgeDoctorCheck } from '@/entities/profile';
import { doctorCleared } from '@/entities/programme';
import { useT } from '@/shared/lib/i18n';
import { sheet } from '@/shared/ui/workout';

export function DoctorCheckButton() {
  const t = useT();
  return (
    <Pressable accessibilityRole="button" onPress={() => {
      acknowledgeDoctorCheck();
      doctorCleared();
    }}
      style={({ pressed }) => [s.button, pressed && sheet.press]}>
      <Text style={s.label}>{t('safety.doctorChecked')}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  button: { ...sheet.button, height: 'auto', minHeight: 52, padding: 12 },
  label: { ...sheet.buttonText, flexShrink: 1, textAlign: 'center' },
});
