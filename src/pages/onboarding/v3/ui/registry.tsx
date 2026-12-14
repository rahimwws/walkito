import type { ComponentType } from 'react';

import type { V3StepKey } from '../model/steps';
import type { V3StepProps } from './step-props';
import { FirstSessionStep } from './steps/first-session-step';
import { GoalsStep } from './steps/goals-step';
import { MorningPainStep } from './steps/morningPain-step';
import { PainStep } from './steps/pain-step';
import { PlanRevealStep } from './steps/plan-reveal-step';
import { RoleStep } from './steps/role-step';
import { SafetyStep } from './steps/safety-step';

/**
 * The component that draws each screen, by step key: `ui/steps/<key>-step.tsx`.
 * A full record, so a key added to `V3_STEP_KEYS` without its component does
 * not compile.
 *
 * Adding a screen: write `steps/<key>-step.tsx` taking `V3StepProps`, add its
 * key to `V3_STEP_KEYS` and its row to `V3_STEPS`, and its line here.
 */
export const V3_STEP_VIEWS: Readonly<Record<V3StepKey, ComponentType<V3StepProps>>> = {
  goals: GoalsStep,
  safety: SafetyStep,
  'first-session': FirstSessionStep,
  pain: PainStep,
  morningPain: MorningPainStep,
  role: RoleStep,
  'plan-reveal': PlanRevealStep,
};
