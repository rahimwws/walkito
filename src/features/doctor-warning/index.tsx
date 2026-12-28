import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { doctorCleared, stopHeld, subscribeDoctorWarning, usePerson } from '@/entities/programme';
import { acknowledgeDoctorCheck } from '@/entities/profile';
import { v3Palette, v3Type, v3MaxScale } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { RootModal } from '@/shared/ui/root-modal';
import { V3Button } from '@/shared/ui/v3/button';

type Props = { onDismiss: () => void; onCleared: () => void };

export function DoctorWarning({ onDismiss, onCleared }: Props) {
  const t = useT();
  return (
    <ScrollView contentContainerStyle={s.content} contentInsetAdjustmentBehavior="never">
      <View style={s.message}>
        <Text maxFontSizeMultiplier={v3MaxScale.title} accessibilityRole="header" style={s.title}>{t('programme.doctor.title')}</Text>
        <Text maxFontSizeMultiplier={v3MaxScale.body} style={s.body}>{t('programme.doctor.text')}</Text>
      </View>
      <V3Button label={t('programme.doctor.ok')} onPress={onDismiss} />
      <V3Button variant="ghost" label={t('programme.doctor.cleared')} onPress={() => {
        acknowledgeDoctorCheck();
        onCleared();
      }} />
    </ScrollView>
  );
}

export function DoctorWarningHost() {
  const person = usePerson();
  const [open, setOpen] = useState(false);
  useEffect(() => subscribeDoctorWarning(() => setOpen(true)), []);
  const close = () => setOpen(false);
  if (!open || !stopHeld(person)) return null;
  return (
    <RootModal onRequestClose={close} presentationStyle="pageSheet">
      <SafeAreaView style={s.panel}>
        <DoctorWarning onDismiss={close} onCleared={() => { close(); doctorCleared(); }} />
      </SafeAreaView>
    </RootModal>
  );
}

const s = StyleSheet.create({
  panel: { flex: 1, backgroundColor: v3Palette.page },
  content: { flexGrow: 1, padding: 24, gap: 12 },
  message: { flexGrow: 1, gap: 16, justifyContent: 'center', paddingVertical: 32 },
  title: { ...v3Type.title, color: v3Palette.ink },
  body: { ...v3Type.body, color: v3Palette.inkMuted },
});
