import { StyleSheet, Text, useWindowDimensions } from 'react-native';

import { ZONE_LABEL_KEYS } from '@/entities/leg-zone';
import { colors } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { MascotStill, thumbsUpRig } from '@/shared/ui/mascot';
import { Wash } from '@/shared/ui/ref-kit';

import { openingCareOf } from '../../model/opening-care';
import { Action, Interlude, text } from '../question';
import type { V3StepProps } from '../step-props';

export function StartingPointStep(page: V3StepProps) {
  const t = useT();
  const { height } = useWindowDimensions();
  const { zones, side, score, noPain } = openingCareOf(page.answers);
  const places = zones.map((zone) => t(ZONE_LABEL_KEYS[zone])).join(', ');
  const title = noPain
    ? t('v3.card.noPain')
    : !side
      ? t('openingCare.where')
      : score == null
        ? t('v3.intake.place', { places, side: side.label(t) })
        : t('v3.intake.score', { places, side: side.label(t), score });
  return (
    <Interlude
      back={page.back}
      backdrop={<Wash start={0.35} />}
      contentStyle={s.center}
      footer={<Action label={t('onboarding.cta.continue')} disabled={!page.canContinue} onPress={() => page.next()} />}>
      <MascotStill rig={thumbsUpRig} size={Math.min(height * 0.265, 238)} surface={colors.surface} />
      <Text accessibilityRole="header" style={[text.title, text.center, s.title]}>
        {title}
      </Text>
      <Text style={[text.body, text.center, s.note]}>
        {t(noPain ? 'openingCare.withoutRating' : score == null ? 'openingCare.later' : 'v3.intake.compare')}
      </Text>
    </Interlude>
  );
}

const s = StyleSheet.create({
  center: { paddingTop: 68 },
  title: { marginTop: 24 },
  note: { marginTop: 8, maxWidth: 320 },
});
