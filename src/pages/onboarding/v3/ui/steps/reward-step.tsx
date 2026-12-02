import { useT } from '@/shared/lib/i18n';

import { InfoStub } from '../stubs/info-stub';
import type { V3StepProps } from '../step-props';

/**
 * Screen `reward`: group C. A placeholder body that runs the path; the
 * implementer of group C owns this file and replaces its body (spec C).
 */
export function RewardStep({ next }: V3StepProps) {
  const t = useT();
  return <InfoStub title={t('v3.reward.title')} sub={t('v3.reward.sub')} cta={t('v3.reward.cta')} onNext={() => next()} />;
}
