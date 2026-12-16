export const FIRST_RETEST_DAYS = 4 + 14;

export function retestAt(now: number): number {
  const check = new Date(now);
  return check.setDate(check.getDate() + FIRST_RETEST_DAYS);
}

export function retestDate(from: Date): Date {
  return new Date(retestAt(from.getTime()));
}

export function comparisonDate(dateKey: string, planDay = 1): Date {
  const [year, month, day] = dateKey.split('-').map(Number);
  const start = new Date(year, month - 1, day - planDay + 1, 12);
  return new Date(retestAt(start.getTime()));
}

export function dayLabel(at: number, language: string): string {
  return new Intl.DateTimeFormat(language, { day: 'numeric', month: 'long' }).format(new Date(at));
}
