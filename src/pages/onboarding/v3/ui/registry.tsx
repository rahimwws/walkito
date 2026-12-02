import type { ComponentType } from 'react';

import type { V3StepKey } from '../model/steps';
import type { V3StepProps } from './step-props';
import { BuildingStep } from './steps/building-step';
import { BunionStep } from './steps/bunion-step';
import { DayStep } from './steps/day-step';
import { DurationStep } from './steps/duration-step';
import { EquipmentStep } from './steps/equipment-step';
import { FirstMoveStep } from './steps/first-move-step';
import { GoalsStep } from './steps/goals-step';
import { HandsOnStep } from './steps/hands-on-step';
import { MorningPainStep } from './steps/morningPain-step';
import { NameStep } from './steps/name-step';
import { NotifyStep } from './steps/notify-step';
import { PainStep } from './steps/pain-step';
import { PlanDaysStep } from './steps/planDays-step';
import { PlanRevealStep } from './steps/plan-reveal-step';
import { ProofResearchStep } from './steps/proof-research-step';
import { RewardStep } from './steps/reward-step';
import { RoleStep } from './steps/role-step';
import { RunnerStep } from './steps/runner-step';
import { SafetyStep } from './steps/safety-step';
import { SideStep } from './steps/side-step';
import { SourceStep } from './steps/source-step';
import { StartingPointStep } from './steps/starting-point-step';
import { ToeStep } from './steps/toe-step';
import { TriedStep } from './steps/tried-step';
import { WakeStep } from './steps/wake-step';
import { WelcomeStep } from './steps/welcome-step';

/**
 * The component that draws each screen, by step key: `ui/steps/<key>-step.tsx`.
 * A full record, so a key added to `V3_STEP_KEYS` without its component does
 * not compile.
 *
 * Who owns which file (the screens are built in four groups, each touching
 * only its own):
 *
 * - A, the intro and the pain block: welcome, pain, side, morningPain,
 *   starting-point, duration, safety, tried.
 * - B, the questions: proof-research, goals, role, day, runner, hands-on,
 *   toe, bunion.
 * - C, the first move and making it hers: first-move, reward, name, wake,
 *   notify, planDays, equipment, source.
 * - D, the plan: building, plan-reveal, the plan card, the finish.
 *
 * Adding a screen: write `steps/<key>-step.tsx` taking `V3StepProps`, add its
 * key to `V3_STEP_KEYS` and its row to `V3_STEPS`, and its line here.
 */
export const V3_STEP_VIEWS: Readonly<Record<V3StepKey, ComponentType<V3StepProps>>> = {
  welcome: WelcomeStep,
  pain: PainStep,
  side: SideStep,
  morningPain: MorningPainStep,
  'starting-point': StartingPointStep,
  duration: DurationStep,
  safety: SafetyStep,
  tried: TriedStep,
  'proof-research': ProofResearchStep,
  goals: GoalsStep,
  role: RoleStep,
  day: DayStep,
  runner: RunnerStep,
  'hands-on': HandsOnStep,
  toe: ToeStep,
  bunion: BunionStep,
  'first-move': FirstMoveStep,
  reward: RewardStep,
  name: NameStep,
  wake: WakeStep,
  notify: NotifyStep,
  planDays: PlanDaysStep,
  equipment: EquipmentStep,
  source: SourceStep,
  building: BuildingStep,
  'plan-reveal': PlanRevealStep,
};
