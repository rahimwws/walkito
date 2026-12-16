export function urgentToday(safety: readonly string[] | undefined, reported: string | null, today: string): boolean {
  return reported === today && (safety ?? []).some((value) => value === 'calf' || value === 'pop' || value === 'diabetes');
}
