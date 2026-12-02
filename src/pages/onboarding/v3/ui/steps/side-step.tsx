import { ChoiceStub } from '../stubs/choice-stub';
import type { V3StepProps } from '../step-props';

/**
 * Screen `side`: group A. A placeholder body that runs the path; the
 * implementer of group A owns this file and replaces its body (spec C).
 */
export function SideStep(props: V3StepProps) {
  return <ChoiceStub {...props} />;
}
