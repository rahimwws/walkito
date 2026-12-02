import { ChoiceStub } from '../stubs/choice-stub';
import type { V3StepProps } from '../step-props';

/**
 * Screen `source`: group C. A placeholder body that runs the path; the
 * implementer of group C owns this file and replaces its body (spec C).
 */
export function SourceStep(props: V3StepProps) {
  return <ChoiceStub {...props} />;
}
