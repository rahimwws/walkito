import { StyleSheet, Text, useWindowDimensions } from 'react-native';

import { kindFrom } from '@/entities/profile';
import { v3MaxScale, v3Palette, v3Space, v3Type } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { idleRig } from '@/shared/ui/mascot';
import { V3Button } from '@/shared/ui/v3/button';

import { activityBranch, activityPatch, selectedChoice } from '../../model/everyday-care';
import type { V3StepProps } from '../step-props';
import { AskBody } from './ask-b';
import { EverydayChoices, useEverydayChoices } from './everyday-choices';

export function RoleStep(props: V3StepProps) {
  const t = useT();
  const group = useEverydayChoices(props, activityPatch);
  const { height, fontScale } = useWindowDimensions();
  const pinImpact = height >= 640 && fontScale <= 1.2;
  const followUp = activityBranch(props.answers);
  const kind = kindFrom(selectedChoice(props.answers, 'role') ?? null, selectedChoice(props.answers, 'day') ?? null);
  const newRunner = followUp === 'runner' && selectedChoice(props.answers, 'runner') === 'new';
  const impact = group.ready && (
    <Text accessibilityLiveRegion="polite" style={styles.impact} maxFontSizeMultiplier={v3MaxScale.body}>
      {newRunner ? t('everydayCare.newRunner') : t(`everydayCare.${kind}`)}
    </Text>
  );
  return (
    <AskBody
      pastel="butter"
      rig={idleRig}
      stage={null}
      line={t('v3.role.ask')}
      footer={
        <>
          {pinImpact && impact}
          <V3Button
            label={t('onboarding.cta.continue')}
            onPress={() => group.advance()}
            disabled={!group.ready}
            loading={props.busy}
          />
        </>
      }>
      <EverydayChoices question="role" group={group} />
      {followUp != null && <EverydayChoices key={followUp} question={followUp} group={group} />}
      {!pinImpact && impact}
    </AskBody>
  );
}

const styles = StyleSheet.create({
  impact: { ...v3Type.body, color: v3Palette.inkMuted, textAlign: 'center', paddingHorizontal: v3Space.xs },
});
