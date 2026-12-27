import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { exerciseById } from '@/entities/program';
import { colors, fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import type { NextLoad, Work } from '@/shared/lib/strength';
import { Feeling } from '@/shared/ui/dawn';
import { ReplayMask } from '@/shared/ui/replay-mask';

import type { Feel } from '../../model/feel';

export type StrengthFeedback = {
  question: Work | null;
  answer: (feel: Feel) => void;
  changes: readonly NextLoad[];
};

const options = ['easy', 'right', 'hard', 'hurt'] as const;

export function StrengthQuestion({ work, answer }: { work: Work; answer: StrengthFeedback['answer'] }) {
  const t = useT();
  const [picked, setPicked] = useState<Feel | null>(null);
  const question = t('exercises.strength.question', { move: t(exerciseById(work.id).titleKey) });
  return (
    <ReplayMask style={s.card}>
      <Text style={s.title} accessibilityRole="header" maxFontSizeMultiplier={1.3}>{question}</Text>
      <View style={s.row}>
        {options.map((feel, i) => (
          <Pressable key={feel} accessibilityRole="button"
            accessibilityLabel={`${question} ${t(`sessionDone.feel.${feel}`)}`}
            disabled={picked != null}
            accessibilityState={{ selected: picked === feel, disabled: picked != null }}
            onPress={() => { void Haptics.selectionAsync(); setPicked(feel); answer(feel); }}
            style={({ pressed }) => [s.option, (pressed || picked === feel) && s.pressed]}>
            <Feeling index={i} size={32} />
            <Text style={s.label} maxFontSizeMultiplier={1.25}>{t(`sessionDone.feel.${feel}`)}</Text>
          </Pressable>
        ))}
      </View>
    </ReplayMask>
  );
}

export function StrengthSummary({ question, answer, changes }: StrengthFeedback) {
  const t = useT();
  return (
    <ReplayMask style={s.summary}>
      {question && <StrengthQuestion work={question} answer={answer} />}
      {changes.map(({ id, reps, lastReps, pack }) => {
        const line = t('exercises.strength.next', { move: t(exerciseById(id).titleKey), from: lastReps, to: reps });
        return (
          <Text key={id} style={s.change} accessibilityLiveRegion="polite">
            {pack === 'none' ? line : t(`exercises.strength.${pack}`, { dose: line })}
          </Text>
        );
      })}
    </ReplayMask>
  );
}

const s = StyleSheet.create({
  card: { borderRadius: 22, backgroundColor: colors.surface, paddingHorizontal: 6, paddingVertical: 12, gap: 6 },
  title: { ...fonts.semibold(17, -0.35), color: colors.text, textAlign: 'center', paddingHorizontal: 8 },
  row: { flexDirection: 'row', gap: 2 },
  option: { flex: 1, alignItems: 'center', paddingVertical: 5, gap: 5, borderRadius: 16 },
  pressed: { backgroundColor: colors.accentSoft },
  label: { ...fonts.medium(17, -0.4), color: colors.text, textAlign: 'center' },
  summary: { paddingHorizontal: 12, gap: 12 },
  change: { ...fonts.medium(17, -0.3), color: colors.text, textAlign: 'center', paddingHorizontal: 8 },
});
