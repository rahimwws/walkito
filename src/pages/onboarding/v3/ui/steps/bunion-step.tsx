import { ChoiceStub } from '../stubs/choice-stub';
import type { V3StepProps } from '../step-props';

/**
 * Screen `bunion`: group B. A placeholder body that runs the path; the
 * implementer of group B owns this file and replaces its body (spec C).
 */
export function BunionStep(props: V3StepProps) {
  return <ChoiceStub {...props} />;
}
