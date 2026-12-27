export function urgentToday(safety: readonly string[] | undefined, reported: string | null, today: string): boolean {
  return reported === today && (safety ?? []).some((value) => value === 'calf' || value === 'pop' || value === 'diabetes');
}

const SEATED_ANSWERS = ['calf', 'pop', 'diabetes', 'fall'];

export function seatedOnlyFor(safety: readonly string[] | undefined): boolean {
  return (safety ?? []).some((value) => SEATED_ANSWERS.includes(value));
}
