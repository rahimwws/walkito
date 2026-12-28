import {
  allLogs, checkInOn, dateKeyForDay, firstStepOn, fromDateKey, painEntriesOn, sessions, todayDayNumber,
} from '@/entities/program';
import { dayNumber, programmeStart, type Person } from '@/entities/programme';
import { kv } from '@/shared/lib/storage';
import { finished } from './timetable';

type Reading = { score: number; at: number };
type Result = { inSessionPain: number | null; completedAt: number; feedback: string | null };

export function recovery(person: Person, readings: readonly Reading[], results: readonly Result[]) {
  const events = [
    ...readings.map(({ score, at }) => ({ at, score, session: false, hard: false })),
    ...results.map(r => ({ at: r.completedAt, score: r.inSessionPain, session: true, hard: r.feedback === 'hard' })),
  ].sort((a, b) => a.at - b.at);
  let latest = person.firstPain;
  let seated = person.safety.includes('numb') || (latest ?? 0) >= 6;
  let wins = 0;
  for (const event of events) {
    latest = event.score ?? latest;
    if ((latest ?? 0) >= 6) seated = true;
    if (latest == null || latest > 4 || event.hard) wins = 0;
    else if (event.session && ++wins >= 2) seated = false;
  }
  return { latest, seated };
}

export function recoveryNow(person: Person, now: number) {
  const today = todayDayNumber(now);
  const readings = Object.keys(allLogs()).map(Number).filter(day => day <= today)
    .flatMap(day => painEntriesOn(day).map(entry => ({ score: entry.score, at: entry.at || fromDateKey(dateKeyForDay(day)).getTime() })));
  const records = sessions().filter(s => s.completedAt <= now && finished(s));
  return { records, ...recovery(person, readings, records) };
}

export function askMorningAgain(now: number) {
  const day = todayDayNumber(now);
  if (day < 1 || checkInOn(day) || dayNumber(now) - dayNumber(programmeStart()) < 7) return false;
  for (let d = Math.max(1, day - 6); d < day; d++) {
    if (firstStepOn(d) != null) return false;
  }
  const key = `programme/morningAsked/${programmeStart()}`;
  if (day - (kv.getNumber(key) ?? 0) < 7) return false;
  kv.set(key, day);
  return true;
}
