import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { LEG_ASPECT, LegMap, MAX_ZONES, ZONE_LABEL_KEYS, toggleZone, type LegZone } from '@/entities/leg-zone';
import { colors } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { SIDE, Wash } from '@/shared/ui/ref-kit';
import { useScreenReader } from '@/shared/ui/v3/auto-advance';

import { openingCareOf } from '../../model/opening-care';
import { PAIN_SPOTS } from '../../model/pain-block';
import { Action, AnswerRow, Link, Question } from '../question';
import type { V3StepProps } from '../step-props';

export function PainStep(page: V3StepProps) {
  const t = useT();
  const reader = useScreenReader();
  const [full, setFull] = useState(false);
  const { zones } = openingCareOf(page.answers);
  const { width } = useWindowDimensions();
  const toggle = (zone: LegZone) => {
    const updated = toggleZone(zones, zone);
    setFull(updated == null);
    if (updated == null) return;
    if (!reader) void Haptics.selectionAsync();
    page.setAnswer([...updated], 'pain');
  };
  return (
    <Question
      page={page}
      title={t('v3.intake.where')}
      subtitle={t(full ? 'v3.pain.full' : 'v3.intake.spots', { count: MAX_ZONES })}
      backdrop={<Wash from={0.86} strength={0.35} />}
      contentStyle={reader ? undefined : s.mapArea}
      trailing={!zones.length && <Link label={t('openingCare.none')} onPress={() => page.next({ pain: ['none'] })} />}
      footer={<Action label={t('v3.chrome.next')} disabled={!zones.length} onPress={() => page.next()} />}>
      {reader ? (
        PAIN_SPOTS.map((zone) => (
          <AnswerRow key={zone} multi label={t(ZONE_LABEL_KEYS[zone])} selected={zones.includes(zone)} onPress={() => toggle(zone)} />
        ))
      ) : (
        <View style={s.stage}>
          <Wash start={0.5} />
          <Svg style={s.top} width="100%" height={24} viewBox="0 0 393 24" preserveAspectRatio="none">
            <Path d="M0 0 H393 Q196 46 0 0Z" fill={colors.surface} />
          </Svg>
          <View style={[s.leg, { maxHeight: width / LEG_ASPECT }]}>
            <LegMap immediate selected={zones} onToggle={toggle} />
          </View>
          <Svg style={s.bottom} width="100%" height={24} viewBox="0 0 393 24" preserveAspectRatio="none">
            <Path d="M0 24 H393 Q196 -22 0 24Z" fill={colors.surface} />
          </Svg>
        </View>
      )}
    </Question>
  );
}

const s = StyleSheet.create({
  mapArea: { marginTop: 36, marginHorizontal: -SIDE, paddingBottom: 36, minHeight: 350 },
  stage: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  leg: { position: 'absolute', top: 0, height: '95%', aspectRatio: LEG_ASPECT, maxWidth: '100%' },
  top: { position: 'absolute', top: -1 },
  bottom: { position: 'absolute', bottom: -1 },
});
