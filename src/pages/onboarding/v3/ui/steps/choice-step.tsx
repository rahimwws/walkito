import * as Haptics from 'expo-haptics';
import { Platform, StyleSheet, Text, View } from 'react-native';

import { useT } from '@/shared/lib/i18n';
import { useV3AutoAdvance } from '@/shared/ui/v3/auto-advance';
import { toggleOption } from '@/shared/ui/v3/option-card';

import { QUESTION_PHOTOS } from '../../../config/question-photos';
import { FootCheckImage } from '../../../ui/foot-check-image';
import { listOf } from '../../model/flow';
import { sideAskKey } from '../../model/pain-block';
import { V3_QUESTIONS } from '../../model/questions';
import { Action, AnswerRow, Question, sheet } from '../question';
import type { V3StepProps } from '../step-props';

export function ChoiceStep(page: V3StepProps & { onSubmit?: (values: string[]) => void; notice?: string }) {
  const t = useT();
  const advance = useV3AutoAdvance();
  const key = page.step.key;
  const question = V3_QUESTIONS[key];
  const selected = listOf(page.answer);
  const auto = !question.multi && !advance.screenReader;
  const pick = (value: string) => {
    if (auto && advance.skipIfPending(selected, value)) return;
    const next = toggleOption(selected, value, question);
    if (!next) return;
    void Haptics.selectionAsync();
    page.setAnswer(next);
    if (auto) advance.schedule(() => page.next());
  };
  const submit = () => page.onSubmit ? page.onSubmit(selected) : page.next();
  const picture = QUESTION_PHOTOS[key];
  return (
    <Question
      page={page}
      title={key === 'side' ? t(sideAskKey(page.answers.pain)) : question.title(t)}
      subtitle={question.subtitle?.(t)}
      footer={!auto && <Action label={t('v3.chrome.next')} disabled={!selected.length || page.busy} onPress={submit} />}>
      {picture && <View style={s.image}><FootCheckImage source={picture} /></View>}
      {question.options.filter((option) => !option.platform || option.platform === Platform.OS).map((option) => (
        <AnswerRow
          key={option.value}
          label={option.label(t)}
          caption={option.caption?.(t)}
          selected={selected.includes(option.value)}
          multi={question.multi}
          onPress={() => pick(option.value)}
        />
      ))}
      {page.notice && <Text style={[sheet.hint, s.note]}>{page.notice}</Text>}
      {key === 'side' && <Text style={[sheet.hint, s.note]}>{t('onboarding.pain.disclaimer')}</Text>}
    </Question>
  );
}

const s = StyleSheet.create({
  image: { height: 185, alignSelf: 'stretch', overflow: 'hidden', marginHorizontal: 16 },
  note: { marginHorizontal: 16 },
});
