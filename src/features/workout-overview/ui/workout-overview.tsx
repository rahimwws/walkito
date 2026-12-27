import Cancel01Icon from '@hugeicons/core-free-icons/Cancel01Icon';
import { Image, Modal, ScrollView, StyleSheet, Text, View } from 'react-native';

import { exerciseById } from '@/entities/program';
import { colors, exerciseCovers, fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { ReplayMask } from '@/shared/ui/replay-mask';
import { CircleButton, sheet, tones } from '@/shared/ui/workout';

type Step = { exerciseId: string; seconds: number };

export function WorkoutOverview({ visible, current, steps, onClose }: {
  visible: boolean; current?: number; steps: readonly Step[]; onClose: () => void;
}) {
  const t = useT();
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <ReplayMask style={s.screen}>
        <View style={sheet.nav}>
          <CircleButton icon={Cancel01Icon} label={t('common.close')} onPress={onClose} />
          <Text style={sheet.title}>{t('relief.overview')}</Text>
          <View style={sheet.spacer} />
        </View>
        <ScrollView contentContainerStyle={s.list}>
          {steps.map(({ exerciseId, seconds }, i) => (
            <View key={`${exerciseId}.${i}`} style={[s.row, current === i && s.active]}>
              <Image source={exerciseCovers[exerciseId]} style={s.photo} />
              <View style={s.content}>
                <Text style={s.title}>{t(exerciseById(exerciseId).titleKey)}</Text>
                <Text style={sheet.muted}>{t('quick.seconds', { count: Math.round(seconds) })}</Text>
              </View>
            </View>
          ))}
        </ScrollView>
      </ReplayMask>
    </Modal>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tones.mist },
  list: { paddingHorizontal: 16, paddingBottom: 40, gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 10, borderRadius: 20, backgroundColor: tones.glass },
  content: { flex: 1, gap: 6 },
  active: { backgroundColor: colors.accentSoft },
  title: { ...fonts.medium(17, -0.35), color: tones.ink },
  photo: { width: 84, height: 84, borderRadius: 12 },
});
