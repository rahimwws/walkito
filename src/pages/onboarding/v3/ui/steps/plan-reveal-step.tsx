import { useT } from '@/shared/lib/i18n';

import { InfoStub } from '../stubs/info-stub';
import type { V3StepProps } from '../step-props';

/**
 * Screen `plan-reveal`: group D. The last screen: the plan is ready. Its
 * button is the engine's `next` on the last step, which runs the finish
 * (`finishOnboardingV3`) and puts the paywall in this screen's place. A
 * placeholder body; the group D implementer owns this file and replaces it
 * (spec C25).
 */
export function PlanRevealStep({ next, busy }: V3StepProps) {
  const t = useT();
  return <InfoStub title={t('v3.reveal.eyebrow')} cta={t('v3.reveal.cta')} onNext={() => next()} busy={busy} />;
}
