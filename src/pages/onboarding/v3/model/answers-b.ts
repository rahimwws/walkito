/**
 * What the questions of group B say back, as rules: which line of the proof
 * screen she gets, and which reply the mascot gives to each answer. Pure, and
 * tested (`answers-b.test.ts`); the screens only draw what these name.
 *
 * The keys are catalogue keys (spec C09 to C15). A value this table does not
 * know gets the quiet reply, never none.
 */
import { hurts, type V3Answers } from './steps';

export type ProofLineKey =
  | 'v3.proof.lineInsoles'
  | 'v3.proof.lineRest'
  | 'v3.proof.lineStretching'
  | 'v3.proof.lineShoes'
  | 'v3.proof.linePhysio'
  | 'v3.proof.lineNothing'
  | 'v3.proof.lineNoPain';

/** The order a line is picked in when she ticked several: the spec's. */
const PROOF_BY_TRIED: readonly [string, ProofLineKey][] = [
  ['insoles', 'v3.proof.lineInsoles'],
  ['rest', 'v3.proof.lineRest'],
  ['stretching', 'v3.proof.lineStretching'],
  ['shoes', 'v3.proof.lineShoes'],
  ['physio', 'v3.proof.linePhysio'],
];

/**
 * The headline and the line under it. Nothing hurts: the other pair. Pain
 * and what she tried: the line for the first thing she ticked, in the spec's
 * order; none ticked (or none asked) is "starting fresh".
 */
export function proofCopy(answers: V3Answers): { title: 'v3.proof.title' | 'v3.proof.titleNoPain'; line: ProofLineKey } {
  if (!hurts(answers)) return { title: 'v3.proof.titleNoPain', line: 'v3.proof.lineNoPain' };
  const tried = Array.isArray(answers.tried) ? answers.tried : [];
  const found = PROOF_BY_TRIED.find(([value]) => tried.includes(value));
  return { title: 'v3.proof.title', line: found?.[1] ?? 'v3.proof.lineNothing' };
}

export const GOAL_REPLY = {
  mornings: 'v3.goals.replyMornings',
  walk: 'v3.goals.replyWalk',
  shift: 'v3.goals.replyShift',
  runs: 'v3.goals.replyRuns',
  shoes: 'v3.goals.replyShoes',
  evenings: 'v3.goals.replyEvenings',
} as const;

export type GoalReplyKey = (typeof GOAL_REPLY)[keyof typeof GOAL_REPLY];

/** The reply to a goal: the lead one's, or the walking one for a value nobody knows. */
export function goalReply(lead: string): GoalReplyKey {
  return GOAL_REPLY[lead as keyof typeof GOAL_REPLY] ?? GOAL_REPLY.walk;
}

export function roleReply(role: string): 'v3.role.replyWalking' | 'v3.role.replyFeet' | 'v3.role.replyRunning' | 'v3.role.replyBoth' {
  if (role === 'feet') return 'v3.role.replyFeet';
  if (role === 'running') return 'v3.role.replyRunning';
  if (role === 'both') return 'v3.role.replyBoth';
  return 'v3.role.replyWalking';
}

export function dayReply(day: string): 'v3.day.replySit8' | 'v3.day.replySit4' | 'v3.day.replyFeet' {
  if (day === 'sit8') return 'v3.day.replySit8';
  if (day === 'sit4') return 'v3.day.replySit4';
  return 'v3.day.replyFeet';
}

/** Just getting started is met one step lighter; everybody else is fitted around her runs. */
export function runnerReply(runner: string): 'v3.runner.replyNew' | 'v3.runner.reply' {
  return runner === 'new' ? 'v3.runner.replyNew' : 'v3.runner.reply';
}

/** The big toe: whatever she answers, the reply is good news about the plan. */
export function toeReply(toe: string): 'v3.toe.replyYes' | 'v3.toe.replyOther' {
  return toe === 'yes' ? 'v3.toe.replyYes' : 'v3.toe.replyOther';
}

/** The bunion: a slight one or yes gets toe work; not sure changes nothing. */
export function bunionReply(bunion: string): 'v3.bunion.replyNo' | 'v3.bunion.replyYes' | 'v3.bunion.replyUnsure' {
  if (bunion === 'little' || bunion === 'yes') return 'v3.bunion.replyYes';
  if (bunion === 'unsure') return 'v3.bunion.replyUnsure';
  return 'v3.bunion.replyNo';
}
