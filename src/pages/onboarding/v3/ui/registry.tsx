import type { ComponentType } from 'react';

import type { V3StepKind } from '../model/steps';
import type { V3StepProps } from './step-props';
import { BuildingStep } from './steps/building-step';
import { ChoiceStep } from './steps/choice-step';
import { FinishStep } from './steps/finish-step';
import { MorningPainStep } from './steps/morning-pain-step';
import { NameStep } from './steps/name-step';
import { NotifyStep } from './steps/notify-step';
import { PainStep } from './steps/pain-step';
import { WakeStep } from './steps/wake-step';
import { WelcomeStep } from './steps/welcome-step';

/**
 * The component that draws each kind of step. A full record, so a kind added
 * to `V3StepKind` without its component does not compile.
 *
 * Adding a screen: write `steps/<name>-step.tsx` taking `V3StepProps`, add
 * its kind to `V3StepKind` and its line here, and put its row in `V3_STEPS`.
 */
export const V3_STEP_VIEWS: Readonly<Record<V3StepKind, ComponentType<V3StepProps>>> = {
  welcome: WelcomeStep,
  choice: ChoiceStep,
  pain: PainStep,
  'morning-pain': MorningPainStep,
  wake: WakeStep,
  notify: NotifyStep,
  name: NameStep,
  building: BuildingStep,
  finish: FinishStep,
};
