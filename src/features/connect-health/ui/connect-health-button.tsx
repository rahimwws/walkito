import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text } from 'react-native';

import { connectHealth, type HealthOutcome } from '@/entities/health';
import { useT } from '@/shared/lib/i18n';
import { sheet } from '@/shared/ui/workout';

export function ConnectHealthButton({ onResult }: { onResult?: (outcome: HealthOutcome) => void }) {
  const t = useT();
  const [busy, setBusy] = useState(false);
  const connect = async () => {
    if (busy) return;
    setBusy(true);
    const { outcome } = await connectHealth();
    setBusy(false);
    onResult?.(outcome);
  };
  return (
    <Pressable accessibilityRole="button" disabled={busy} accessibilityState={{ busy, disabled: busy }}
      style={({ pressed }) => [styles.button, (pressed || busy) && sheet.press]} onPress={connect}>
      <Text style={styles.label}>
        {t(Platform.OS === 'android' ? 'progress.onFeet.connectCtaAndroid' : 'progress.onFeet.connectCtaIos')}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { ...sheet.button, height: undefined, minHeight: 52, paddingHorizontal: 14, paddingVertical: 12 },
  label: { ...sheet.buttonText, flexShrink: 1, textAlign: 'center' },
});
