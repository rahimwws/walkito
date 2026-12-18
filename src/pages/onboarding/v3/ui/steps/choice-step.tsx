import * as Haptics from 'expo-haptics';
import { Platform, StyleSheet, Text, View } from 'react-native';

import { ZONE_LABEL_KEYS } from '@/entities/leg-zone';
import { FootArt } from '@/features/foot-map';
import { fonts } from '@/shared/config';
import Animated, { ZoomIn, useReducedMotion } from 'react-native-reanimated';
import { useT } from '@/shared/lib/i18n';
import { useV3AutoAdvance } from '@/shared/ui/v3/auto-advance';
import { toggleOption } from '@/shared/ui/v3/option-card';

import { QUESTION_PHOTOS } from '../../../config/question-photos';
import { openingCareOf } from '../../model/opening-care';
import { listOf } from '../../model/flow';
import { sideAskKey } from '../../model/pain-block';
import { V3_QUESTIONS } from '../../model/questions';
import { Action, AnswerRow, Question, easeOut } from '../question';
import type { V3StepProps } from '../step-props';

export function ChoiceStep(page: V3StepProps & { onSubmit?: (values: string[]) => void }) {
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
    if (question.multi || selected[0] !== value) void Haptics.selectionAsync();
    page.setAnswer(next);
    if (auto) advance.schedule(() => page.next(), 210);
  };
  const submit = () => page.onSubmit ? page.onSubmit(selected) : page.next();
  const picture = QUESTION_PHOTOS[key];
  const reduce = useReducedMotion();
  const long = key === 'source' || key === 'safety';
  const zones = openingCareOf(page.answers).zones;
  const subtitle = key === 'side' ? zones.map((zone) => t(ZONE_LABEL_KEYS[zone])).join(', ')
    : question.multi ? t('firstLight.multi') : picture ? question.subtitle?.(t) : undefined;
  return (
    <Question page={page} title={key === 'side' ? t(sideAskKey(page.answers.pain)) : question.title(t)}
      subtitle={subtitle} contentStyle={[long && s.long, !!picture && s.compact, key === 'side' && s.side]}
      footer={!auto && <Action label={t('v3.chrome.next')} disabled={!selected.length || page.busy} onPress={submit} />}>
      {key === 'side' && <View style={s.map}><FootArt height={254} zones={zones} /></View>}
      {picture && (
        <View style={s.figure}>
          <Animated.Image source={picture} resizeMode="contain" style={s.image} accessible={false}
            entering={reduce ? undefined : ZoomIn.withInitialValues({ transform: [{ scale: 0.965 }] }).duration(520).easing(easeOut)} />
          {key === 'bunion' && <View style={s.labels}>
            <Text style={s.caption}>{t('onboarding.bunion.straight')}</Text>
            <Text style={s.caption}>{t('onboarding.bunion.example')}</Text>
          </View>}
        </View>
      )}
      {question.options.filter((option) => !option.platform || option.platform === Platform.OS).map((option) => (
        <AnswerRow key={option.value} label={option.label(t)} caption={option.caption?.(t)}
          selected={selected.includes(option.value)} multi={question.multi} compact={!!picture} long={long}
          onPress={() => pick(option.value)} />
      ))}
    </Question>
  );
}

const s = StyleSheet.create({
  long: { marginTop: 16, gap: 4 },
  compact: { marginTop: 17, gap: 4 },
  side: { marginTop: 0 },
  map: { marginHorizontal: 8, marginBottom: 16 },
  figure: { marginBottom: 6, marginHorizontal: 8 },
  image: { width: '100%', height: 220 },
  labels: { flexDirection: 'row', justifyContent: 'center', gap: 12 },
  caption: { ...fonts.regular(15, -0.25), width: '35%', color: '#C3C5C6', textAlign: 'center' },
});
