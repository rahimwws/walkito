import { useT } from '@/shared/lib/i18n';

import { InfoStub } from '../stubs/info-stub';
import type { V3StepProps } from '../step-props';

/**
 * Screen `hands-on`: group B. A placeholder body that runs the path; the
 * implementer of group B owns this file and replaces its body (spec C).
 */
export function HandsOnStep({ next }: V3StepProps) {
  const t = useT();
  return (
    <InfoStub
      masked
      title={t('v3.hands.title')}
      sub={t('v3.hands.sub')}
      cta={t('v3.hands.cta')}
      onNext={() => next({ 'hands-on': ['yes'] })}
      skip={t('v3.hands.skip')}
      onSkip={() => next({ 'hands-on': ['later'] })}
    />
  );
}
