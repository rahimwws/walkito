import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { LEG_ASPECT, LegMap, MAX_ZONES, ZONE_LABEL_KEYS, toggleZone, type LegZone } from '@/entities/leg-zone';
import { useT } from '@/shared/lib/i18n';
import { SIDE } from '@/shared/ui/ref-kit';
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
      contentStyle={reader ? undefined : s.mapArea}
      trailing={!zones.length && <Link label={t('openingCare.none')} onPress={() => page.next({ pain: ['none'] })} />}
      footer={<Action label={t('v3.chrome.next')} disabled={!zones.length} onPress={() => page.next()} />}>
      {reader ? (
        PAIN_SPOTS.map((zone) => (
          <AnswerRow key={zone} multi label={t(ZONE_LABEL_KEYS[zone])} selected={zones.includes(zone)} onPress={() => toggle(zone)} />
        ))
      ) : (
        <View style={s.stage}>
          <View style={[s.leg, { maxHeight: width / LEG_ASPECT }]}>
            <LegMap immediate selected={zones} onToggle={toggle} />
          </View>
        </View>
      )}
    </Question>
  );
}

const s = StyleSheet.create({
  mapArea: { marginTop: 36, marginHorizontal: -SIDE, paddingBottom: 36, minHeight: 350 },
  stage: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  leg: { position: 'absolute', top: 0, height: '95%', aspectRatio: LEG_ASPECT, maxWidth: '100%' },
});
