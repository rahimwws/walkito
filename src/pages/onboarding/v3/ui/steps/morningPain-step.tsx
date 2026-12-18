import { useState } from 'react';
import { StyleSheet, Text, View, type GestureResponderEvent } from 'react-native';

import { fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';

import { morningPainOf, MORNING_PAIN_SEED } from '../../../model/journey';
import { Action, Question, sheet } from '../question';
import type { V3StepProps } from '../step-props';

export function MorningPainStep(page: V3StepProps) {
  const t = useT();
  const [width, setWidth] = useState(0);
  const given = morningPainOf(page.answers);
  const score = given ?? MORNING_PAIN_SEED;
  const choose = (value: number) => page.setAnswer(String(Math.max(0, Math.min(10, Math.round(value)))));
  const slide = (event: GestureResponderEvent) => {
    if (width) choose(10 * event.nativeEvent.locationX / width);
  };
  const offset = score * width / 10;
  return (
    <Question
      page={page}
      title={t('v3.morning.ask')}
      footer={<Action label={t(given == null ? 'v3.morning.ctaEmpty' : 'v3.chrome.next')} disabled={given == null} onPress={() => page.next()} />}>
      <View style={s.area}>
        <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)} style={s.rail}
          accessible accessibilityRole="adjustable" accessibilityLabel={t('v3.morning.ask')}
          accessibilityValue={{ min: 0, max: 10, now: score, text: t('v3.morning.a11y', { score }) }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }, { name: 'activate' }]}
          onAccessibilityAction={({ nativeEvent }) => choose(score + (nativeEvent.actionName === 'increment' ? 1 : nativeEvent.actionName === 'decrement' ? -1 : 0))}
          onStartShouldSetResponder={() => true} onResponderGrant={slide} onResponderMove={slide}>
          <View pointerEvents="none" style={s.track} />
          <View pointerEvents="none" style={[s.thumb, { left: offset - 16 }]}>
            <View style={s.pointer} />
            <View style={[s.bubble, { left: Math.min(0, width - offset - 22) + Math.max(-22, -offset - 4) }]}>
              <Text style={s.number}>{score}</Text>
            </View>
          </View>
        </View>
        <View style={s.ends}>
          <Text style={sheet.hint}>{t('v3.morning.min')}</Text>
          <Text style={sheet.hint}>{t('v3.morning.max')}</Text>
        </View>
      </View>
    </Question>
  );
}

const s = StyleSheet.create({
  area: { marginHorizontal: 26, marginTop: 60 },
  rail: { height: 60, justifyContent: 'center' },
  track: { height: 8, borderRadius: 8, backgroundColor: '#595A5C' },
  thumb: { position: 'absolute', width: 32, height: 32, borderRadius: 18, borderColor: '#FFF', borderWidth: 1, backgroundColor: '#09DDBC' },
  pointer: { position: 'absolute', left: 8, bottom: 43, width: 14, height: 14, transform: [{ rotate: '45deg' }], backgroundColor: '#FFF' },
  bubble: { position: 'absolute', bottom: 50, width: 74, height: 34, borderRadius: 4, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFF' },
  number: { ...fonts.medium(17), color: '#171719' },
  ends: { flexDirection: 'row', justifyContent: 'space-between' },
});
