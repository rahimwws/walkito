import { ChoiceStub } from '../stubs/choice-stub';
import type { V3StepProps } from '../step-props';

/**
 * Screen `duration`: group A. A placeholder body that runs the path; the
 * implementer of group A owns this file and replaces its body (spec C).
 */
export function DurationStep(props: V3StepProps) {
  return <ChoiceStub {...props} />;
}
