import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { requestNotificationAccess, wakeLabel } from '@/entities/notifications';
import { fonts } from '@/shared/config';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { TimePicker } from '@/shared/ui/time-picker';

import { wakeOf } from '../../../model/story';
import { V3_QUESTIONS } from '../../model/questions';
import { daysOf, minutesOf, weeklyMinutes } from '../../model/rhythm';
import { Action, AnswerRow, Link, Photo, Question, sheet, WhiteAction } from '../question';
import type { V3StepProps } from '../step-props';

export function WakeStep(page: V3StepProps) {
  const t = useT();
  const minutes = wakeOf(page.answers);
  return (
    <Question page={page} title={t('v3.intake.wake')}
      footer={<Action label={t('v3.chrome.next')} onPress={() => page.next({ wake: String(minutes) })} />}>
      <View style={s.picker}>
        <TimePicker minutes={minutes} onChange={(value) => page.setAnswer(String(value))} variant="wheel" />
      </View>
    </Question>
  );
}

export function NotifyStep(page: V3StepProps) {
  const t = useT();
  const time = wakeLabel(wakeOf(page.answers), useLanguage());
  const [asking, setAsking] = useState(false);
  const pending = useRef(false);
  useEffect(() => () => { pending.current = false; }, []);
  const request = async () => {
    if (pending.current) return;
    pending.current = true;
    setAsking(true);
    try {
      const granted = await requestNotificationAccess('onboarding');
      if (pending.current) page.next({ notify: granted ? 'yes' : 'no', notifyAsked: 'yes' });
    } finally {
      pending.current = false;
      setAsking(false);
    }
  };
  return (
    <Photo page={page} title={t('v3.notify.title', { time }).replace(/[\[\]]/g, '')} subtitle={t('onboarding.notify.consent')}
      footer={<WhiteAction label={t('v3.notify.cta')} disabled={asking} onPress={request} />}
      trailing={<Link label={t('v3.notify.notNow')} disabled={asking} onPress={() => page.next({ notify: 'no' })} />} />
  );
}

export function PlanDaysStep(page: V3StepProps) {
  const t = useT();
  const days = daysOf(page.answers);
  const minutes = minutesOf(page.answers);
  const total = weeklyMinutes(days, minutes);
  return (
    <Question page={page} title={t('v3.rhythm.ask')} footer={<Action label={t('v3.chrome.next')} onPress={() => page.next()} />}>
      {(['planDays', 'planMinutes'] as const).map((key) => (
        <View key={key}>
          <Text style={s.heading}>{t(key === 'planDays' ? 'v3.rhythm.days' : 'v3.rhythm.minutes')}</Text>
          {V3_QUESTIONS[key].options.map((option) => (
            <AnswerRow key={option.value} label={option.label(t)} selected={option.value === (key === 'planDays' ? days : minutes)}
              onPress={() => page.setAnswer([option.value], key)} />
          ))}
        </View>
      ))}
      <Text style={[sheet.hint, s.summary]}>{t('v3.rhythm.total', { count: total }).replace(/[\[\]]/g, '')}</Text>
    </Question>
  );
}

const s = StyleSheet.create({
  picker: { alignItems: 'center', marginTop: 22 },
  heading: { ...fonts.semibold(17), marginLeft: 16, color: '#FFF', marginBottom: 6 },
  summary: { marginHorizontal: 16 },
});
