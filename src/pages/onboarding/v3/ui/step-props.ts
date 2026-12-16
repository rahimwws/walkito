import type { Panel } from '../model/panels';
import type { V3Answer, V3Answers, V3Step } from '../model/steps';

/**
 * What every v3 step component is given: the one props shape of the flow.
 *
 * A step draws its body and its own bottom action area (`V3Body` with a
 * `footer`) and tells the engine what happened through these. It does not
 * track, save, ask for tracking permission or finish: the engine
 * (`onboarding-v3-page`) does, for every step alike.
 */
export type V3StepProps = {
  panel: Panel;
  startSample: boolean;
  /** This step's row in the table. */
  step: V3Step;
  /** Everything answered so far, the seeds included. Read-only. */
  answers: V3Answers;
  /** This step's own answer: `answers[step.key]`. */
  answer: V3Answer | undefined;
  /** Writes an answer: this step's, or another key's. Kept at once, so a tap
   * and then the button each build on the one before. */
  setAnswer: (value: V3Answer, key?: string) => void;
  /**
   * On to the next step that applies; on the last step, the end of the
   * onboarding. `patch` is written into the answers first and is read by the
   * skip rules of this very move. Ignored while the answer is not enough
   * (`canContinue`) and while the flow is already moving.
   */
  next: (patch?: V3Answers) => void;
  /** Back one step, over anything that does not apply. */
  back: () => void;
  /** Whether this step's answer is enough to go on: what its button is
   * enabled by. */
  canContinue: boolean;
  /** The flow is leaving this step and waiting on something (the end of the
   * onboarding): the button shows it and ignores taps. */
  busy: boolean;
  /** Nothing after this step for this person: `next` finishes. */
  isLast: boolean;
  /** This screen's place among the ones this person will see, from 1. */
  position: { at: number; of: number };
};
