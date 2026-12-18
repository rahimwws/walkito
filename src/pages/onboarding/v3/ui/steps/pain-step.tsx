import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { toggleZone, type LegZone } from '@/entities/leg-zone';
import { AreaPicker } from '@/features/foot-map';
import { useT } from '@/shared/lib/i18n';

import { openingCareOf } from '../../model/opening-care';
import { Action, Question, sheet } from '../question';
import type { V3StepProps } from '../step-props';

export function PainStep(page: V3StepProps) {
  const t = useT();
  const [full, setFull] = useState(false);
  const { zones } = openingCareOf(page.answers);
  useEffect(() => {
    if (!full) return;
    const timer = setTimeout(() => setFull(false), 2500);
    return () => clearTimeout(timer);
  }, [full]);
  const toggle = (zone: LegZone) => {
    const updated = toggleZone(zones, zone);
    setFull(updated == null);
    if (!updated) return;
    void Haptics.selectionAsync();
    page.setAnswer([...updated], 'pain');
  };
  return (
    <Question page={page} title={t('v3.pain.ask')} subtitle={t('firstLight.spots')} contentStyle={s.map}
      footer={<>
        <Pressable accessibilityRole="button" style={s.none} onPress={() => page.next({ pain: ['none'] })}>
          <Text style={sheet.copy}>{t('v3.pain.none')}</Text>
        </Pressable>
        <Action label={t('v3.chrome.next')} disabled={!zones.length} onPress={() => page.next()} />
      </>}>
      <AreaPicker selected={zones} onPick={toggle} />
      {full && <Text accessibilityRole="alert" accessibilityLiveRegion="assertive" style={[sheet.copy, s.toast]}>{t('firstLight.full')}</Text>}
    </Question>
  );
}

const s = StyleSheet.create({
  map: { marginHorizontal: -16, marginTop: 6 },
  none: { flex: 1, minHeight: 44, justifyContent: 'center' },
  toast: { position: 'absolute', top: 0, left: 8, right: 8, padding: 16, backgroundColor: '#FCFCFA', color: '#1B1C1E', borderRadius: 16, overflow: 'hidden' },
});
