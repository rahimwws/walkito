import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

import { toggleZone, type LegZone } from '@/entities/leg-zone';
import { useT } from '@/shared/lib/i18n';

import { openingCareOf } from '../../model/opening-care';
import { AreaPicker } from '../foot-map';
import { Action, Question } from '../question';
import type { V3StepProps } from '../step-props';

export function PainStep(page: V3StepProps) {
  const t = useT();
  const [full, setFull] = useState(false);
  const { zones } = openingCareOf(page.answers);
  useEffect(() => {
    if (!full) return;
    AccessibilityInfo.announceForAccessibility(t('firstLight.full'));
    const timer = setTimeout(() => setFull(false), 2500);
    return () => clearTimeout(timer);
  }, [full, t]);
  const toggle = (zone: LegZone) => {
    const updated = toggleZone(zones, zone);
    setFull(updated == null);
    if (!updated) return;
    void Haptics.selectionAsync();
    page.setAnswer([...updated], 'pain');
  };
  return (
    <Question page={page} title={t('v3.intake.where')} subtitle={t(full ? 'firstLight.full' : 'firstLight.spots')}
      footer={<Action label={t('v3.chrome.next')} disabled={!zones.length} onPress={() => page.next()} />}>
      <AreaPicker selected={zones} onPick={toggle} />
    </Question>
  );
}
