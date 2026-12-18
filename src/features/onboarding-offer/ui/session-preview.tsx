import { StyleSheet, Text, View } from 'react-native';

import { exerciseById } from '@/entities/program';
import type { ProtocolStep } from '@/entities/protocols';
import { fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';

import { Action, Sheet } from './pieces';

export function SessionPreview({ title, steps, minutes, onClose }: {
  steps: readonly ProtocolStep[]; minutes: number; title: string; onClose: () => void;
}) {
  const t = useT();
  return (
    <Sheet title={t('firstLight.session', { area: title, minutes })} onClose={onClose}>
      <View style={s.moves}>
        {steps.map(({ exerciseId, seconds }, i) => (
          <View accessible key={exerciseId} style={s.row}>
            <View style={s.badge}><Text style={s.number}>{i + 1}</Text></View>
            <Text style={s.name}>{t(exerciseId === 'short_foot_seated' ? 'exampleLight.arch.title' : exerciseById(exerciseId).titleKey)}</Text>
            <Text style={s.time}>{t('quick.seconds', { count: seconds })}</Text>
          </View>
        ))}
      </View>
      <Action label={t('common.done')} onPress={onClose} />
    </Sheet>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 76, paddingVertical: 10 },
  moves: { marginBottom: 13 },
  badge: { width: 31, height: 31, backgroundColor: '#F0EBFF', borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  number: { ...fonts.medium(17), color: '#5940C7' },
  name: { ...fonts.medium(18, -0.4), lineHeight: 24, flex: 1, color: '#201C32' },
  time: { ...fonts.regular(17, -0.3), color: '#605A6C' },
});
