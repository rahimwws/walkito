import { StyleSheet, View } from 'react-native';

import { colors } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';

import { QUESTION_PHOTOS } from '../../../config/question-photos';
import { FootCheckImage } from '../../../ui/foot-check-image';
import { footCheckPatch, selectedChoice } from '../../model/everyday-care';
import { Arc } from '../arc';
import { Action, Link, Question } from '../question';
import type { V3StepProps } from '../step-props';

export function ToeStep(page: V3StepProps) {
  const t = useT();
  const bunion = page.panel === 'bunion';
  const key = bunion ? 'bunion' : 'toe';
  const title = t(bunion ? 'onboarding.bunion.title' : 'v3.toe.ask');
  const values = bunion ? ['no', 'little', 'yes'] : ['yes', 'little', 'no'];
  const labels = [t('onboarding.bunion.no'), t('v3.intake.slight'), t('onboarding.bunion.yes')];
  const index = values.indexOf(selectedChoice(page.answers, key) ?? '');
  const alternate = () => {
    if (bunion) page.next({ bunion: ['unsure'] });
    else page.next(footCheckPatch(page.answers, true) ?? undefined);
  };
  return (
    <Question
      page={page}
      title={title}
      contentStyle={s.body}
      footer={
        <>
          <Action label={t('onboarding.cta.continue')} disabled={index < 0} onPress={() => page.next()} />
          <Link
            label={t(bunion ? 'everydayCare.unsure' : index < 0 ? 'everydayCare.skip' : 'everydayCare.skipRest')}
            onPress={alternate}
          />
        </>
      }>
      <View style={s.photo}>
        <FootCheckImage source={QUESTION_PHOTOS[key]} />
      </View>
      <Arc
        label={title}
        labels={bunion ? labels : [labels[2], t('onboarding.toe.little'), labels[0]]}
        selected={index < 0 ? null : index}
        onChange={(at) => page.setAnswer([values[at]], key)}
      />
    </Question>
  );
}

const s = StyleSheet.create({
  body: { justifyContent: 'space-between', paddingBottom: 6 },
  photo: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    aspectRatio: 1.5,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: colors.surface2,
  },
});
