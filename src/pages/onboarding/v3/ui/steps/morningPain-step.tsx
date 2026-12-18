import * as Haptics from 'expo-haptics';
import { useRef, useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions, type GestureResponderEvent } from 'react-native';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';

import { IN_SESSION_STOP_PAIN } from '@/entities/program';
import { fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';

import { morningPainOf, MORNING_PAIN_SEED } from '../../../model/journey';
import { Action, aqua, easeOut, Landmark, Question, sheet } from '../question';
import type { V3StepProps } from '../step-props';

export function MorningPainStep(page: V3StepProps) {
  const t = useT();
  const { height } = useWindowDimensions();
  const art = Math.min(268, Math.max(130, height - 606));
  const [width, setWidth] = useState(0);
  const reduce = useReducedMotion();
  const given = morningPainOf(page.answers);
  const score = given ?? MORNING_PAIN_SEED;
  const last = useRef(given);
  const choose = (value: number) => {
    const next = Math.max(0, Math.min(10, Math.round(value)));
    if (last.current === next) return;
    last.current = next;
    void Haptics.selectionAsync();
    page.setAnswer(String(next));
  };
  const slide = (event: GestureResponderEvent) => {
    if (width > 32) choose(10 * (event.nativeEvent.locationX - 16) / (width - 32));
  };
  const offset = Math.max(0, width - 32) * score / 10;
  return (
    <Question page={page} title={t('v3.morning.ask')} contentStyle={s.area}
      footer={<Action label={t(given == null ? 'v3.morning.ctaEmpty' : 'v3.morning.cta')} disabled={given == null} onPress={() => page.next()} />}>
      <Landmark name="seat" height={art} circle={art * 0.86} />
      <Text style={s.score} maxFontSizeMultiplier={1.25}>{score}<Text style={s.ten}>{' / 10'}</Text></Text>
      <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)} style={s.rail}
        accessible accessibilityRole="adjustable" accessibilityLabel={t('v3.morning.ask')}
        accessibilityValue={{ min: 0, max: 10, now: score, text: t('v3.morning.a11y', { score }) }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }, { name: 'activate' }]}
        onAccessibilityAction={({ nativeEvent }) => choose(score + (nativeEvent.actionName === 'increment' ? 1 : nativeEvent.actionName === 'decrement' ? -1 : 0))}
        onStartShouldSetResponder={() => true} onResponderGrant={slide} onResponderMove={slide}
        onResponderTerminationRequest={() => false}>
        <View pointerEvents="none" style={s.ruler}>
          {Array.from({ length: 51 }, (_, i) => <View key={i} style={[s.tick, i % 5 === 0 && s.major]} />)}
        </View>
        <View pointerEvents="none" style={s.track}><View style={[s.lit, s.filled, { width: offset + 16 }]} /></View>
        <View pointerEvents="none" style={[s.thumb, { left: offset }]} />
      </View>
      <View style={s.ends}>
        <Text style={sheet.hint}>{t('v3.morning.min')}</Text>
        <Text style={sheet.hint}>{t('firstLight.worst')}</Text>
      </View>
      {given != null && score >= IN_SESSION_STOP_PAIN && (
        <Animated.View style={s.note} entering={reduce ? undefined : FadeInDown.duration(220).easing(easeOut)}>
          <Text style={s.warning}>{t('firstLight.high')}</Text>
        </Animated.View>
      )}
    </Question>
  );
}

const s = StyleSheet.create({
  area: { marginHorizontal: 10, marginTop: 26, gap: 0 },
  score: { ...fonts.regular(82, -4), marginTop: 17, lineHeight: 94, color: '#FCFCFA', textAlign: 'center', fontVariant: ['tabular-nums'] },
  ten: { ...fonts.regular(28, -1.5), color: '#C3C5C6' },
  rail: { marginTop: 13, height: 78 },
  ruler: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 28, paddingHorizontal: 0 },
  tick: { height: 21, width: 1, backgroundColor: '#65676B' },
  major: { height: 24, backgroundColor: '#BABEBF' },
  lit: { backgroundColor: aqua },
  track: { marginTop: 21.5, height: 7, borderRadius: 4, backgroundColor: '#55585B' },
  filled: { height: 7, borderRadius: 4 },
  thumb: { width: 32, height: 32, borderRadius: 16, borderWidth: 2, borderColor: '#FFF', backgroundColor: aqua, position: 'absolute', top: 37, boxShadow: '0px 2px 6px #0006' },
  ends: { flexDirection: 'row', justifyContent: 'space-between' },
  warning: { ...fonts.regular(17, -0.35), color: '#C9C6D2', textAlign: 'center', flex: 1 },
  note: { marginTop: 21, flexDirection: 'row', gap: 12, alignItems: 'center' },
});
