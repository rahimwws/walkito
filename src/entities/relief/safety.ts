const URGENT_ANSWERS = ['calf', 'pop', 'diabetes'];

export function urgentStop(intake: { safety?: readonly string[]; doctorChecked?: boolean; v?: unknown } | null): boolean {
  return intake?.doctorChecked !== true && (intake?.safety ?? []).some((value) =>
    URGENT_ANSWERS.includes(value) || (intake?.v === 4 && value === 'fall'));
}

const SEATED_ANSWERS = [...URGENT_ANSWERS, 'fall'];

export function seatedOnlyFor(safety: readonly string[] | undefined): boolean {
  return (safety ?? []).some((value) => SEATED_ANSWERS.includes(value));
}
