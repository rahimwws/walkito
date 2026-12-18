import type { ComponentType } from 'react';
import type { V3StepKey } from '../model/steps';
import type { V3StepProps } from './step-props';
import { ChoiceStep } from './steps/choice-step';
import { FirstMoveStep } from './steps/first-move-step';
import { HandsOnStep } from './steps/hands-on-step';
import { MorningPainStep } from './steps/morningPain-step';
import { NameStep } from './steps/name-step';
import { PainStep } from './steps/pain-step';
import { NotifyStep, PlanDaysStep, WakeStep } from './steps/preferences';
import { SafetyStep } from './steps/safety-step';
import { BuildingStep, PlanRevealStep, ProofResearchStep, StartingPointStep } from './steps/summaries';
import { RewardStep } from './steps/reward-step';
import { WelcomeStep } from './steps/welcome-step';

export const V3_STEP_VIEWS: Readonly<Record<V3StepKey, ComponentType<V3StepProps>>> = {
  welcome: WelcomeStep,
  pain: PainStep,
  side: ChoiceStep,
  morningPain: MorningPainStep,
  'starting-point': StartingPointStep,
  duration: ChoiceStep,
  safety: SafetyStep,
  tried: ChoiceStep,
  'proof-research': ProofResearchStep,
  goals: ChoiceStep,
  role: ChoiceStep,
  day: ChoiceStep,
  runner: ChoiceStep,
  'hands-on': HandsOnStep,
  toe: ChoiceStep,
  bunion: ChoiceStep,
  'first-move': FirstMoveStep,
  reward: RewardStep,
  name: NameStep,
  wake: WakeStep,
  notify: NotifyStep,
  planDays: PlanDaysStep,
  equipment: ChoiceStep,
  source: ChoiceStep,
  building: BuildingStep,
  'plan-reveal': PlanRevealStep,
};
