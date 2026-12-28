import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import Cancel01Icon from '@hugeicons/core-free-icons/Cancel01Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { v3MaxScale } from '@/shared/config';
import type { LegZone } from '@/entities/leg-zone';
import { useIntake } from '@/entities/profile';
import { planSettings } from '@/entities/program';
import { helpsTips } from '@/entities/relief/helps';
import { useT } from '@/shared/lib/i18n';
import { ReplayMask } from '@/shared/ui/replay-mask';
import { CircleButton, sheet, tones } from '@/shared/ui/workout';

export function HelpsRow({ zones }: { zones: readonly LegZone[] }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const tips = helpsTips(zones, useIntake()?.safety, planSettings().protectFeet);
  if (!tips.length) return null;

  const close = () => setOpen(false);
  const title = t('pages.plan.helps.title');
  return (
    <>
      <Pressable accessibilityRole="button" onPress={() => setOpen(true)} style={({ pressed }) => [s.row, pressed && sheet.press]}>
        <Text maxFontSizeMultiplier={v3MaxScale.button} style={s.label}>{title}</Text>
        <HugeiconsIcon icon={ArrowRight01Icon} size={18} color="#FFF" />
      </Pressable>
      <Modal visible={open} animationType="slide" presentationStyle="pageSheet" onRequestClose={close}>
        <ReplayMask style={s.screen}>
          <View style={sheet.nav}>
            <CircleButton icon={Cancel01Icon} label={t('common.close')} onPress={close} />
            <Text maxFontSizeMultiplier={v3MaxScale.title} style={sheet.title} accessibilityRole="header">{title}</Text>
            <View style={sheet.spacer} />
          </View>
          <ScrollView contentContainerStyle={s.tips}>
            {tips.map((key) => <Text maxFontSizeMultiplier={v3MaxScale.body} key={key} style={sheet.body}>{t(key)}</Text>)}
          </ScrollView>
        </ReplayMask>
      </Modal>
    </>
  );
}

const s = StyleSheet.create({
  row: { minHeight: 44, paddingHorizontal: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    gap: 8, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#FFFFFF3D' },
  label: { ...sheet.body, color: '#FFF', flexShrink: 1 },
  screen: { flex: 1, backgroundColor: tones.mist },
  tips: { paddingHorizontal: 20, paddingBottom: 44, gap: 18 },
});
