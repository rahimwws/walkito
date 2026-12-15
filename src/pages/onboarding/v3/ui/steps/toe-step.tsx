import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { v3MaxScale, v3Palette, v3Space, v3Type } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { pointingRig } from '@/shared/ui/mascot';
import { V3Button } from '@/shared/ui/v3/button';

import { QUESTION_PHOTOS } from '../../../config/question-photos';
import { toeWorkFrom } from '../../../model/intake';
import { footCheckPatch, selectedChoice } from '../../model/everyday-care';
import type { V3StepProps } from '../step-props';
import { AskBody } from './ask-b';
import { EverydayChoices, useEverydayChoices } from './everyday-choices';
import { FootCard } from './foot-card-b';

export function ToeStep(props: V3StepProps) {
  const t = useT();
  const group = useEverydayChoices(props, footCheckPatch);
  const started = selectedChoice(props.answers, 'toe') != null || selectedChoice(props.answers, 'bunion') != null;
  const { width, height, fontScale } = useWindowDimensions();
  const wide = width >= 740 && fontScale <= 1.15;
  const small = height < 740;
  return (
    <AskBody
      masked
      pastel="butter"
      rig={pointingRig}
      stage={null}
      line={t('everydayCare.checks')}
      footer={
        <>
          <V3Button
            label={t('onboarding.cta.continue')}
            onPress={() => group.advance()}
            disabled={!group.ready}
            loading={props.busy}
          />
          {!group.ready && (
            <V3Button
              variant="ghost"
              size="small"
              label={t(started ? 'everydayCare.skipRest' : 'everydayCare.skip')}
              disabled={props.busy}
              onPress={() => group.advance(true)}
            />
          )}
        </>
      }>
      <View style={[styles.checks, wide && styles.wide]}>
        <View style={wide && styles.column}>
          <EverydayChoices question="toe" group={group}>
            <FootCard picture={QUESTION_PHOTOS.toe} height={small ? 132 : 150} align="center">
              <Text style={styles.hint} maxFontSizeMultiplier={v3MaxScale.body}>
                {t('v3.toe.hint')}
              </Text>
            </FootCard>
          </EverydayChoices>
        </View>
        <View style={wide && styles.column}>
          <EverydayChoices question="bunion" group={group}>
            <FootCard picture={QUESTION_PHOTOS.bunion} height={small ? 124 : 134} align="bottom">
              <View style={styles.captions}>
                <Text style={styles.caption} maxFontSizeMultiplier={v3MaxScale.body}>
                  {t('onboarding.bunion.straight')}
                </Text>
                <Text style={styles.caption} maxFontSizeMultiplier={v3MaxScale.body}>
                  {t('onboarding.bunion.example')}
                </Text>
              </View>
              <Text style={styles.hint} maxFontSizeMultiplier={v3MaxScale.body}>
                {t('onboarding.bunion.blurb')}
              </Text>
              <Text style={styles.hint} maxFontSizeMultiplier={v3MaxScale.body}>
                {t('onboarding.bunion.note')}
              </Text>
            </FootCard>
          </EverydayChoices>
        </View>
      </View>
      {group.ready && toeWorkFrom(props.answers) && (
        <Text accessibilityLiveRegion="polite" style={styles.hint} maxFontSizeMultiplier={v3MaxScale.body}>
          {t('everydayCare.toeFocus')}
        </Text>
      )}
    </AskBody>
  );
}

const styles = StyleSheet.create({
  checks: { gap: v3Space.xl },
  wide: { flexDirection: 'row' },
  column: { flex: 1 },
  captions: { flexDirection: 'row', gap: v3Space.sm },
  caption: { ...v3Type.label, flex: 1, textAlign: 'center', color: v3Palette.ink },
  hint: { ...v3Type.caption, color: v3Palette.inkMuted },
});
