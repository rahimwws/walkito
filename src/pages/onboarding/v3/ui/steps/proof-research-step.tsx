import { useT } from '@/shared/lib/i18n';

import { InfoStub } from '../stubs/info-stub';
import type { V3StepProps } from '../step-props';

/**
 * Screen `proof-research`: group B. A placeholder body that runs the path; the
 * implementer of group B owns this file and replaces its body (spec C).
 */
export function ProofResearchStep({ next }: V3StepProps) {
  const t = useT();
  return <InfoStub title={t('v3.proof.title')} sub={t('v3.proof.fact')} cta={t('v3.proof.cta')} onNext={() => next()} />;
}
