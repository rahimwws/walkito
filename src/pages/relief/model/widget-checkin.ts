import { checkInOn, isFirstStepTime, logPain, morningHistory, settleOffset } from '@/entities/program';

export function recordWidgetFine(intake: Parameters<typeof morningHistory>[0], now = Date.now()): boolean {
  const { day, today } = morningHistory(intake, now);
  if (day < 1 || today != null || checkInOn(day) != null) return false;
  logPain(day, 0, undefined, now, isFirstStepTime(now) ? 'firstSteps' : 'day');
  settleOffset(day);
  return true;
}
