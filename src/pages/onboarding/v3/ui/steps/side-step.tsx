import { StyleSheet, View } from 'react-native';

import { useT } from '@/shared/lib/i18n';
import { FluentIcon } from '@/shared/ui/fluent-icon';

import { listOf } from '../../model/flow';
import { sideAskKey } from '../../model/pain-block';
import { V3_QUESTIONS } from '../../model/questions';
import { AnswerRow, Question } from '../question';
import type { V3StepProps } from '../step-props';

export function SideStep(page: V3StepProps) {
  const t = useT();
  return (
    <Question page={page} title={t(sideAskKey(page.answers.pain))}>
      {V3_QUESTIONS.side.options.map(({ value, label }) => (
        <AnswerRow
          key={value}
          label={label(t)}
          selected={listOf(page.answer).includes(value)}
          onPress={() => page.next({ side: [value] })}
          lead={
            <View style={s.feet}>
              {value !== 'right' && (
                <View style={s.flip}>
                  <FluentIcon name="foot" size={value === 'both' ? 18 : 30} />
                </View>
              )}
              {value !== 'left' && <FluentIcon name="foot" size={value === 'both' ? 18 : 30} />}
            </View>
          }
        />
      ))}
    </Question>
  );
}

const s = StyleSheet.create({
  feet: { width: 30, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  flip: { transform: [{ scaleX: -1 }] },
});
