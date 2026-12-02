import { StyleSheet, Text } from 'react-native';

import { v3MaxScale, v3Palette, v3Type } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { pointingRig, thumbsUpRig } from '@/shared/ui/mascot';

import { toeReply } from '../../model/answers-b';
import type { V3StepProps } from '../step-props';
import { AskSingle, askOptions } from './ask-b';
import { FootCard } from './foot-card-b';

const TOE_LIFT = require('@assets/onboarding/toe-lift.webp');

/**
 * Screen `toe` (C14): a check she does with her own foot, with the photograph
 * to compare. Writes `toe`; `little` or `no` gives the plan toe work. Whatever
 * she answers, the reply is good news about the plan.
 */
export function ToeStep(props: V3StepProps) {
  const t = useT();
  return (
    <AskSingle
      props={props}
      masked
      pastel="butter"
      rig={pointingRig}
      question={t('v3.toe.ask')}
      options={askOptions('toe', t)}
      reply={(value) => ({ rig: thumbsUpRig, state: 'happy', line: t(toeReply(value)) })}
      top={
        <FootCard picture={TOE_LIFT} height={150} align="center">
          <Text style={styles.hint} maxFontSizeMultiplier={v3MaxScale.body}>
            {t('v3.toe.hint')}
          </Text>
        </FootCard>
      }
    />
  );
}

const styles = StyleSheet.create({
  hint: { ...v3Type.caption, color: v3Palette.inkMuted },
});
