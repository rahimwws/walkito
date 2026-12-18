import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { ZoomIn, useReducedMotion } from 'react-native-reanimated';
import { exerciseById } from '@/entities/program';
import type { ProtocolPosition, ProtocolStep } from '@/entities/protocols';
import { exerciseCovers, fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { Action, dim, mint, out, Sheet } from './pieces';

const focus = ZoomIn.withInitialValues({ transform: [{ scale: 0.965 }] }).duration(320).easing(out);
const previewCovers: typeof exerciseCovers = {
  ...exerciseCovers,
  ankle_rocks: require('@assets/exercise-photos/ankle_rocks-3.webp'),
  short_foot_seated: require('@assets/exercise-photos/short_foot_seated-3.webp'),
  short_foot_double: require('@assets/exercise-photos/short_foot_double-3.webp'),
  foot_roll: require('@assets/exercise-photos/foot_roll-3.webp'),
  heel_raise_plain: require('@assets/exercise-photos/heel_raise_plain-3.webp'),
};

export function SessionPreview({ title, steps, position, minutes, onClose }: {
  steps: readonly ProtocolStep[]; position: ProtocolPosition | null;
  minutes: number; title: string; onClose: () => void;
}) {
  const t = useT();
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const selected = steps[index].exerciseId;
  const meta = position === 'in_bed' ? 'relief.card.metaIn_bed' : position === 'seated' ? 'relief.card.metaSeated'
    : position === 'standing' ? 'relief.card.metaStanding' : 'relief.card.metaAny';
  return (
    <Sheet title={title} onClose={onClose}>
      <View style={s.film}>
        <Animated.Image key={selected} entering={reduce ? undefined : focus} style={s.photo}
          source={previewCovers[selected]} accessible={false} />
      </View>
      <View style={s.meta}>
        <Text style={s.muted}>{t(meta, { minutes })}</Text>
        <Text style={s.muted}>{t('paymentCare.stop')}</Text>
      </View>
      <View style={s.moves}>
        {steps.map(({ exerciseId, seconds }, i) => {
          const exercise = exerciseById(exerciseId);
          return (
            <Pressable accessibilityRole="button" key={exerciseId} accessibilityState={{ selected: i === index }}
              onPress={() => setIndex(i)} style={({ pressed }) => [s.row, dim({ pressed })]}>
              <View style={s.move}>
                <Text style={[s.name, i === index && s.active]}>{t(exercise.titleKey)}</Text>
                {index === i && <Text style={s.muted}>{t(exercise.cueKey)}</Text>}
              </View>
              <Text style={[s.time, i === index && s.active]}>{t('quick.seconds', { count: seconds })}</Text>
            </Pressable>
          );
        })}
      </View>
      <Action label={t('common.done')} onPress={onClose} />
    </Sheet>
  );
}

const s = StyleSheet.create({
  photo: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
  film: { height: 198, borderRadius: 17, borderCurve: 'continuous', overflow: 'hidden' },
  meta: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 8, justifyContent: 'space-between', paddingVertical: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 14, borderTopWidth: 1, borderColor: '#FFFFFF26' },
  moves: { marginBottom: 12 },
  move: { flex: 1, gap: 7 },
  muted: { ...fonts.regular(15, -0.25), lineHeight: 21, color: '#C6C8C9' },
  name: { ...fonts.regular(17, -0.4), lineHeight: 21, color: '#FFF' },
  time: { ...fonts.medium(15, -0.3), color: '#FFF' },
  active: { color: mint },
});
