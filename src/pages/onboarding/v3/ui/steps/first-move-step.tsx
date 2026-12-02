import { useT } from '@/shared/lib/i18n';

import { InfoStub } from '../stubs/info-stub';
import type { V3StepProps } from '../step-props';

/**
 * Screen `first-move`: group C. A placeholder body that runs the path; the
 * implementer of group C owns this file and replaces its body (spec C).
 */
export function FirstMoveStep({ next }: V3StepProps) {
  const t = useT();
  return (
    <InfoStub
      title={t('v3.move.title')}
      sub={t('v3.move.stepAny')}
      cta={t('v3.move.cta')}
      onNext={() => next({ firstMove: 'done' })}
      skip={t('v3.move.skip')}
      onSkip={() => next()}
    />
  );
}
