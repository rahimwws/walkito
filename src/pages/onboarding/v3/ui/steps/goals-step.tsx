import type { V3StepProps } from '../step-props';
import { Multiple } from './multiple';

export function GoalsStep(page: V3StepProps) {
  return <Multiple page={page} />;
}
