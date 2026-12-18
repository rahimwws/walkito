import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { MAX_ZONES, ZONE_LABEL_KEYS, toggleZone, type LegZone } from '@/entities/leg-zone';
import { fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { LEG_BOX, landmarkAt, V3Leg, type LegLandmarkKey } from '@/shared/ui/v3/drawings';

import { openingCareOf } from '../../model/opening-care';
import { PAIN_SPOTS } from '../../model/pain-block';
import { Action, aqua, Link, paper, Question } from '../question';
import type { V3StepProps } from '../step-props';

export function PainStep(page: V3StepProps) {
  const t = useT();
  const [full, setFull] = useState(false);
  const { zones } = openingCareOf(page.answers);
  const { width } = useWindowDimensions();
  const figure = Math.min(width - 52, LEG_BOX.width);
  const toggle = (zone: LegZone) => {
    const updated = toggleZone(zones, zone);
    setFull(updated == null);
    if (updated == null) return;
    void Haptics.selectionAsync();
    page.setAnswer([...updated], 'pain');
  };
  return (
    <Question
      page={page}
      title={t('v3.pain.ask')}
      subtitle={t(full ? 'v3.pain.full' : 'v3.pain.hint', { count: MAX_ZONES })}
      trailing={<Link label={t('v3.pain.none')} onPress={() => page.next({ pain: ['none'] })} />}
      footer={<Action label={t('v3.chrome.next')} disabled={!zones.length} onPress={() => page.next()} />}>
      <View style={[s.leg, { width: figure }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <V3Leg width={figure} />
        {PAIN_SPOTS.map((zone) => {
          const at = landmarkAt(zone as LegLandmarkKey, figure);
          return <Pressable key={zone} onPress={() => toggle(zone)} hitSlop={8}
            style={[s.spot, { left: at.x - 11, top: at.y - 11 }, zones.includes(zone) && s.selected]} />;
        })}
      </View>
      <View style={s.choices}>
        {PAIN_SPOTS.map((zone) => {
          const picked = zones.includes(zone);
          return (
            <Pressable key={zone} accessibilityRole="checkbox" accessibilityState={{ checked: picked }} onPress={() => toggle(zone)}
              style={[s.chip, picked && s.selected]}>
              <Text style={[s.text, picked && s.ink]}>{t(ZONE_LABEL_KEYS[zone])}</Text>
            </Pressable>
          );
        })}
      </View>
    </Question>
  );
}

const s = StyleSheet.create({
  leg: { alignSelf: 'center' },
  spot: { position: 'absolute', borderWidth: 2, borderColor: '#FFF', width: 22, height: 22, borderRadius: 12, backgroundColor: paper },
  choices: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginVertical: 16 },
  chip: { minHeight: 44, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 16, borderRadius: 26, backgroundColor: '#FFFFFF13' },
  selected: { backgroundColor: aqua, borderColor: paper },
  text: { ...fonts.medium(17), color: '#FFF' },
  ink: { color: paper },
});
