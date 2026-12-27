import Cancel01Icon from '@hugeicons/core-free-icons/Cancel01Icon';
import { Image, Modal, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { exerciseById } from '@/entities/program';
import { formatProtocolDuration } from '@/entities/protocols/routines';
import { colors, fonts, stepsFor } from '@/shared/config';
import type { PlanDose } from '@/shared/lib/exercise-dose';
import { useT } from '@/shared/lib/i18n';
import { strengthLabel } from '@/shared/lib/strength';
import { ReplayMask } from '@/shared/ui/replay-mask';
import { CircleButton, sheet, tones } from '@/shared/ui/workout';

type Step = { exerciseId: string; seconds: number; dose?: PlanDose; restAfter?: number };

export function WorkoutOverview({ visible, current, steps, onClose }: {
  visible: boolean; current?: number; steps: readonly Step[]; onClose: () => void;
}) {
  const t = useT();
  const compact = useWindowDimensions().width < 360;
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <ReplayMask style={s.screen}>
        <View style={sheet.nav}>
          <CircleButton icon={Cancel01Icon} label={t('common.close')} onPress={onClose} />
          <Text style={sheet.title}>{t('relief.overview')}</Text>
          <View style={sheet.spacer} />
        </View>
        <ScrollView contentContainerStyle={s.list}>
          {steps.map(({ exerciseId, seconds, dose, restAfter = 0 }, i) => {
            const amount = strengthLabel(t, exerciseId, dose);
            const drawing = stepsFor(exerciseId)?.at(-1)?.image;
            return (
              <View key={`${exerciseId}.${i}`} style={[s.row, compact && s.compact, current === i && s.active]}>
                {drawing != null && <Image source={drawing} style={[s.photo, compact && s.small]} resizeMode="contain" />}
                <View style={s.content}>
                  <Text style={s.title}>{t(exerciseById(exerciseId).titleKey)}</Text>
                  {amount && <Text style={sheet.muted}>{amount}</Text>}
                  <Text style={sheet.muted}>{formatProtocolDuration(t, seconds - restAfter)}</Text>
                </View>
              </View>
            );
          })}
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
  compact: { gap: 8, padding: 8 },
  photo: { width: 84, height: 63, borderRadius: 12 },
  small: { width: 56, height: 42 },
});
