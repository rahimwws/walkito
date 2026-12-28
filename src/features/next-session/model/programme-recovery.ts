import {
  allLogs, checkInOn, dateKeyForDay, firstStepOn, fromDateKey, painEntriesOn, sessions, todayDayNumber, useLogsVersion,
} from '@/entities/program';
import {
  dayNumber, getProgramme, hurtCounting, programmeFor, programmeStart, protectedFeet, seated as startsSeated,
  useProgramme, useRecounts, type Person, type Programme,
} from '@/entities/programme';
import { kv } from '@/shared/lib/storage';
import { programmeHistoryStart } from '../limits';
import { finished } from './timetable';

type Reading = { score: number; at: number };
type Result = { inSessionPain: number | null; completedAt: number; feedback: string | null };

export function recovery(person: Person, readings: readonly Reading[], results: readonly Result[]) {
  const events = [
    ...readings.map(({ score, at }) => ({ at, score, session: false, feedback: null })),
    ...results.map(r => ({ at: r.completedAt, score: r.inSessionPain, session: true, feedback: r.feedback })),
  ].sort((a, b) => a.at - b.at);
  let latest = person.firstPain;
  let seated = startsSeated(person);
  let wins = 0;
  for (const event of events) {
    latest = event.score ?? latest;
    if ((latest ?? 0) >= 6) seated = true;
    if ((latest ?? 0) > 4 || event.feedback === 'hard' || latest == null && (!person.doctorChecked || !event.feedback)) wins = 0;
    else if (event.session && ++wins >= 2) seated = false;
  }
  return { latest, seated: protectedFeet(person) || seated };
}

export function forMovement(person: Person, state: ReturnType<typeof recovery>, age: number): Person {
  return {
    ...person,
    firstPain: state.seated ? 6 : state.latest,
    safety: state.seated ? person.safety : [],
    raises: hurtCounting(person) ? 0 : person.raises,
    felt: person.felt === 'worse' && age >= 2 ? null : person.felt,
  };
}

export function recoveryNow(person: Person, now: number) {
  const today = todayDayNumber(now);
  const started = programmeHistoryStart();
  const readings = Object.keys(allLogs()).map(Number).filter(day => day <= today)
    .flatMap(day => painEntriesOn(day).map(entry => ({ score: entry.score, at: entry.at || fromDateKey(dateKeyForDay(day)).getTime() })))
    .filter(entry => entry.at >= started);
  const records = sessions().filter(s => s.completedAt >= started && s.completedAt <= now && finished(s));
  return { records, ...recovery(person, readings, records) };
}

function withBalance(plan: Programme | null) {
  if (!plan || !plan.person.sprain || plan.person.sprain === 'no') return plan;
  const { person } = plan;
  const state = recoveryNow(person, Date.now());
  if (state.seated === startsSeated(person)) return plan;
  const updated = programmeFor(forMovement(person, state, dayNumber(Date.now()) - dayNumber(programmeStart())));
  return { ...updated, person };
}

export function currentProgramme() {
  return withBalance(getProgramme());
}

export function useCurrentProgramme() {
  useLogsVersion();
  useRecounts();
  return withBalance(useProgramme());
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
