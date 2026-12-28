import { MAX_ZONES, type LegZone } from '@/entities/leg-zone/relief';
import { firstStepOn, logFor, sessions, todayDayNumber } from '@/entities/program';
import {
  atDay, dayNumber, getPerson, markedDays, programmeStart, recounts, recordRecount, sportOf, stopHeld,
  type Person, type Recounts,
} from '@/entities/programme';
import { feelings } from '@/entities/relief';
import { kv } from '@/shared/lib/storage';

import { saveProgrammeZones } from '../zones';
import { recoveryNow } from './programme-recovery';
import { recountStatus } from './recount';
import { finished } from './timetable';

export type HomePrompt = 'restore' | 'recount' | LegZone;
type State = {
  day?: number;
  shown?: HomePrompt;
  answered?: boolean;
  restoreAfter?: number;
  placeAfter?: Partial<Record<LegZone, number>>;
};

const key = 'programme/home-prompt';

function state(): State {
  try {
    return JSON.parse(kv.getString(key) ?? '{}') ?? {};
  } catch {
    return {};
  }
}

export function notePromptShown(prompt: HomePrompt, now: number) {
  const current = state();
  const day = dayNumber(now);
  if (current.day !== day) kv.set(key, JSON.stringify({ ...current, day, shown: prompt, answered: false }));
}

function readyForLoad(person: Person, now: number, data: Recounts) {
  if (!sportOf(person) || !person.where.length) return false;
  const age = dayNumber(now) - dayNumber(programmeStart());
  const longer = person.where.some(zone => zone === 'achilles' || zone === 'calf');
  if (age < (longer ? 28 : 14)) return false;
  const since = atDay(now, -13);
  const recent = (at?: number) => at != null && at >= since && at <= now;
  if (recent(data.hurtAt) || recent(data.strengthHurtAt) || recent(data.sampleHurtAt)) return false;
  if (feelings().some(entry => recent(entry.at) && entry.feeling === 'worse')) return false;
  const today = todayDayNumber(now);
  for (let day = Math.max(1, today - 13); day <= today; day++) {
    const morning = firstStepOn(day);
    if (logFor(day)?.sessionEndedEarly || morning != null && morning > 2) return false;
  }
  const days = new Set<number>();
  for (const session of sessions()) {
    if (!recent(session.completedAt)) continue;
    if (session.feedback === 'hard' || session.inSessionPain != null && session.inSessionPain > 2) return false;
    if (finished(session)) days.add(dayNumber(session.completedAt));
  }
  return days.size >= 4 && !recoveryNow(person, now).seated;
}

export function homePrompt(person: Person, entitled: boolean, now: number, data = recounts()): HomePrompt | null {
  if (!entitled || stopHeld(person)) return null;
  const current = state();
  const today = dayNumber(now);
  const sameDay = current.day === today;
  if (sameDay && current.answered) return null;
  const history = markedDays(now);
  const counts = new Map<LegZone, number>();
  for (const { zones } of person.where.length < MAX_ZONES ? history : []) {
    for (const zone of zones) {
      if (!person.where.includes(zone) && today >= (current.placeAfter?.[zone] ?? 0)) {
        counts.set(zone, (counts.get(zone) ?? 0) + 1);
      }
    }
  }
  let prompt: HomePrompt | null = [...counts].find(([, n]) => n >= 3)?.[0] ?? null;
  if (!prompt && today >= (current.restoreAfter ?? 0)) {
    if (!history.length && readyForLoad(person, now, data)) prompt = 'restore';
    else if (recountStatus(person, entitled, now, data)?.prompt) prompt = 'recount';
  }
  return sameDay && current.shown !== prompt ? null : prompt;
}

export function answerPrompt(prompt: HomePrompt, answer: number | 'hurt' | 'later' | 'add', entitled: boolean, now: number) {
  const person = getPerson();
  if (!person || homePrompt(person, entitled, now) !== prompt) return null;
  const day = dayNumber(now);
  const next = { ...state(), day, shown: prompt, answered: true };
  if (answer === 'later') {
    if (prompt === 'restore') next.restoreAfter = day + 7;
    else if (prompt === 'recount') recordRecount('later', now);
    else next.placeAfter = { ...next.placeAfter, [prompt]: day + 14 };
  } else if (answer === 'add') {
    if (prompt === 'restore' || prompt === 'recount') return null;
    saveProgrammeZones([...person.where, prompt]);
  } else {
    if (prompt !== 'restore' && prompt !== 'recount') return null;
    if (typeof answer === 'number' && (!Number.isInteger(answer) || answer < 0 || answer > 999)) return null;
    recordRecount(answer, now, prompt === 'restore');
    if (prompt === 'restore') {
      if (answer === 'hurt') next.restoreAfter = day + 14;
      else saveProgrammeZones([], answer);
    }
  }
  kv.set(key, JSON.stringify(next));
  return true;
}
