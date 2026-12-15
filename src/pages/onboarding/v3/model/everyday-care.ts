import { listOf } from './flow';
import { V3_QUESTIONS } from './questions';
import type { V3Answers } from './steps';

export type EverydayQuestion = 'role' | 'day' | 'runner' | 'toe' | 'bunion';

export function selectedChoice(answers: V3Answers, key: EverydayQuestion): string | undefined {
  const [value] = listOf(answers[key]);
  return V3_QUESTIONS[key].options.find((option) => option.value === value)?.value;
}

export function activityBranch(answers: V3Answers): 'day' | 'runner' | null {
  const role = selectedChoice(answers, 'role');
  if (role === 'walking') return 'day';
  if (role === 'running' || role === 'both') return 'runner';
  return null;
}

export function activityPatch(answers: V3Answers): V3Answers | null {
  const role = selectedChoice(answers, 'role');
  if (role == null) return null;
  const branch = activityBranch(answers);
  if (branch == null) return { role: [role] };
  const value = selectedChoice(answers, branch);
  return value == null ? null : { role: [role], [branch]: [value] };
}

export function footCheckPatch(answers: V3Answers, skip = false): V3Answers | null {
  const toe = selectedChoice(answers, 'toe');
  const bunion = selectedChoice(answers, 'bunion');
  if (!skip && (toe == null || bunion == null)) return null;
  return { toe: toe == null ? [] : [toe], bunion: bunion == null ? [] : [bunion] };
}
