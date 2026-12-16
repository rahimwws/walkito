import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { toggleOption } from '@/shared/ui/v3/option-card';

import { listOf } from '../../model/flow';
import { V3_QUESTIONS } from '../../model/questions';
import { Action, Question } from '../question';
import type { V3StepProps } from '../step-props';
import { useHabitAnswers, weekPatch } from './plan-habit';

export function PlanDaysStep(page: V3StepProps) {
  const t = useT();
  const { latest, change, submit } = useHabitAnswers(page);
  const selected = listOf(page.answers.equipment);
  const question = V3_QUESTIONS.equipment;
  const toggle = (value: string) => {
    const updated = toggleOption(listOf(latest.current.equipment), value, { multi: true, exclusive: 'none' });
    if (!updated) return;
    void Haptics.selectionAsync();
    change('equipment', updated);
  };
  return (
    <Question
      page={page}
      title={question.title(t)}
      contentStyle={s.chips}
      footer={<Action label={t('v3.chrome.next')} onPress={() => submit(weekPatch(latest.current))} />}>
      {question.options.map(({ value, label }) => {
        const checked = selected.includes(value);
        return (
          <Pressable
            key={value}
            accessibilityRole="checkbox"
            accessibilityState={{ checked }}
            onPress={() => toggle(value)}
            hitSlop={2}
            style={({ pressed }) => [s.chip, checked && s.selected, pressed && s.pressed]}>
            <Text style={[s.label, checked && s.on]} maxFontSizeMultiplier={1.4}>
              {value === 'none' ? t('v3.intake.nothing') : label(t)}
            </Text>
          </Pressable>
        );
      })}
    </Question>
  );
}

const s = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', alignContent: 'flex-start', gap: 12, marginTop: 16 },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    maxWidth: '100%',
    minHeight: 40,
    borderRadius: 12,
    borderCurve: 'continuous',
    backgroundColor: colors.accentSoft,
    justifyContent: 'center',
  },
  selected: { backgroundColor: colors.accent },
  pressed: { opacity: 0.75 },
  label: { ...fonts.medium(17), lineHeight: 24, color: colors.accent },
  on: { color: colors.onAccent },
});
