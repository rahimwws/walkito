import * as Haptics from 'expo-haptics';
import { Platform, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { ZONE_LABEL_KEYS } from '@/entities/leg-zone';
import { fonts } from '@/shared/config';
import { SoftArt } from '@/features/onboarding-offer';
import { useT } from '@/shared/lib/i18n';
import { useV3AutoAdvance } from '@/shared/ui/v3/auto-advance';
import { toggleOption } from '@/shared/ui/v3/option-card';

import { openingCareOf } from '../../model/opening-care';
import { listOf } from '../../model/flow';
import { sideAskKey } from '../../model/pain-block';
import { V3_QUESTIONS } from '../../model/questions';
import { FootArt } from '../foot-map';
import { Action, AnswerRow, Landmark, Question, sheet } from '../question';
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
  const { width, height } = useWindowDimensions();
  const picture = key === 'toe' || key === 'bunion' ? key : null;
  const figure = key === 'role' ? 'walk' : key === 'day' ? 'morning' : null;
  const compact = Math.max(0.58, Math.min(1, (height - 540) / 334));
  const long = key === 'source';
  const title = key === 'side' ? t(sideAskKey(page.answers.pain))
    : key === 'safety' ? t('onboarding.safety.title') : key === 'tried' ? t('onboarding.tried.title') : question.title(t);
  const zones = openingCareOf(page.answers).zones;
  const subtitle = key === 'side' ? zones.map((zone) => t(ZONE_LABEL_KEYS[zone])).join(', ')
    : question.multi ? t('firstLight.multi') : picture ? question.subtitle?.(t) : undefined;
  return (
    <Question page={page} title={title}
      subtitle={subtitle} contentStyle={[long && s.long, key === 'side' && s.side]}
      footer={!auto && <Action label={t(key === 'goals' ? 'story.goals.cta' : 'v3.chrome.next')} disabled={!selected.length || page.busy} onPress={submit} />}>
      {key === 'side' && <View style={[s.map, sheet.plate, { width: Math.min(width - 52, 314), height: 249 * compact }]}>
        <FootArt height={239 * compact} zones={zones} mirror={selected[0] === 'right'} />
      </View>}
      {figure && <View style={s.map}>
        <Landmark name={figure} height={(key === 'role' ? 235 : 259) * compact} />
      </View>}
      {picture && (
        <View style={s.figure}>
          <View style={[sheet.plate, { width: width - (key === 'bunion' ? 32 : 52), height: (key === 'bunion' ? 201 : 256) * compact }]}>
            <SoftArt name={picture} width={width - 64} height={(key === 'bunion' ? 189 : 244) * compact} />
          </View>
          {key === 'bunion' && <View style={s.labels}>
            <Text style={s.caption}>{t('firstLight.straight')}</Text>
            <Text style={s.caption}>{t('onboarding.bunion.example')}</Text>
          </View>}
        </View>
      )}
      {question.options.filter((option) => !option.platform || option.platform === Platform.OS).map((option) => (
        <AnswerRow key={option.value} label={option.label(t)} caption={option.caption?.(t)}
          selected={selected.includes(option.value)} multi={question.multi} compact={key === 'bunion'} long={long}
          onPress={() => pick(option.value)} />
      ))}
    </Question>
  );
}

const s = StyleSheet.create({
  long: { marginTop: 16, gap: 4 },
  side: { marginTop: 26 },
  map: { marginBottom: 21, marginTop: 8 },
  figure: { marginBottom: 20, alignItems: 'center', marginTop: 16 },
  labels: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 8 },
  caption: { ...fonts.regular(16, -0.25), maxWidth: '45%', paddingHorizontal: 12, color: '#CBC7D6', textAlign: 'center' },
});
