import { IN_SESSION_STOP_PAIN } from './adapt';
import { intakeScore } from './morning-history';
import { checkInOn, firstStepOn, logFor, programState, todayDayNumber, toDateKey } from './state';

export function gentleDayToday(now: number = Date.now(), intake: Parameters<typeof intakeScore>[0] = null): boolean {
  const day = todayDayNumber(now);
  if (logFor(day)?.date !== toDateKey(new Date(now))) return false;
  const entry = checkInOn(day);
  const baseline = day === 1 && entry?.question == null ? intakeScore(intake, programState().startDate, entry?.score ?? null) : null;
  const score = firstStepOn(day) ?? baseline;
  return score != null && Number.isInteger(score) && score >= IN_SESSION_STOP_PAIN && score <= 10;
}
