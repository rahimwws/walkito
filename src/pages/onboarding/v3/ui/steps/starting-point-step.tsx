import { useT } from '@/shared/lib/i18n';

import { InfoStub } from '../stubs/info-stub';
import type { V3StepProps } from '../step-props';

/**
 * Screen `starting-point`: group A. A placeholder body that runs the path; the
 * implementer of group A owns this file and replaces its body (spec C).
 */
export function StartingPointStep({ next }: V3StepProps) {
  const t = useT();
  return <InfoStub masked title={t('v3.start.title')} sub={t('v3.start.whyOther')} cta={t('onboarding.cta.continue')} onNext={() => next()} />;
}
