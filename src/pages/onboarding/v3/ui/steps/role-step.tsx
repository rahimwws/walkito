import { ChoiceStub } from '../stubs/choice-stub';
import type { V3StepProps } from '../step-props';

/**
 * Screen `role`: group B. A placeholder body that runs the path; the
 * implementer of group B owns this file and replaces its body (spec C).
 */
export function RoleStep(props: V3StepProps) {
  return <ChoiceStub {...props} />;
}
