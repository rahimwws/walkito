import { MAX_ZONES } from '@/entities/leg-zone';
import { useT } from '@/shared/lib/i18n';
import { V3Button } from '@/shared/ui/v3/button';
import { V3Body } from '@/shared/ui/v3/screen';

import { withName } from '../../../model/personalise';
import { PainMapStep } from '../../../ui/pain-map-step';
import { listOf } from '../../model/flow';
import type { V3StepProps } from '../step-props';

/**
 * Where it hurts, on the leg: zones, or `['none']`.
 *
 * PROVISIONAL: the classic flow's own map, drawn in its light colours under
 * the v3 title and button, so the answer is the classic one exactly (the
 * check-in and the plan read zones). The spec restyles or replaces it.
 */
export function PainStep({ answers, answer, setAnswer, next, canContinue, busy }: V3StepProps) {
  const t = useT();
  const name = typeof answers.name === 'string' ? answers.name : '';
  return (
    <V3Body
      scroll={false}
      masked
      title={withName(t('onboarding.pain.title', { name: '{name}' }), name)}
      subtitle={t('onboarding.pain.blurb', { count: MAX_ZONES })}
      footer={<V3Button label={t('onboarding.cta.continue')} onPress={() => next()} disabled={!canContinue} loading={busy} />}>
      <PainMapStep value={listOf(answer)} onChange={setAnswer} />
    </V3Body>
  );
}
