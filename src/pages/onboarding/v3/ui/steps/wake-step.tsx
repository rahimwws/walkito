import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { wakeLabel } from '@/entities/notifications';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { TimePicker } from '@/shared/ui/time-picker';

import { wakeGiven } from '../../model/outcome';
import { Action, AnswerRow, Question } from '../question';
import type { V3StepProps } from '../step-props';
import { useHabitAnswers, wakeMinutesOf } from './plan-habit';

const times = [360, 390, 420, 450];

export function WakeStep(page: V3StepProps) {
  const t = useT();
  const language = useLanguage();
  const { change, latest, submit } = useHabitAnswers(page);
  const given = wakeGiven(page.answers);
  const [custom, setCustom] = useState(given != null && !times.includes(given));
  const minutes = wakeMinutesOf(page.answers);
  return (
    <Question
      page={page}
      title={t('v3.intake.wake')}
      footer={
        custom && <Action label={t('v3.chrome.next')} onPress={() => submit({ wake: String(wakeMinutesOf(latest.current)) })} />
      }>
      {!custom &&
        times.map((time) => (
          <AnswerRow
            key={time}
            icon="timer"
            label={wakeLabel(time, language)}
            selected={!custom && time === given}
            onPress={() => submit({ wake: String(time) })}
          />
        ))}
      <AnswerRow icon="timer" label={t('v3.intake.other')} selected={custom} onPress={() => setCustom(!custom)} />
      {custom && (
        <View style={s.wheel}>
          <TimePicker variant="wheel" minutes={minutes} onChange={(value) => change('wake', String(value))} />
        </View>
      )}
    </Question>
  );
}

const s = StyleSheet.create({
  wheel: { alignItems: 'center' },
});
