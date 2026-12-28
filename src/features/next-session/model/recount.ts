import { sessions } from '@/entities/program';
import {
  atDay, dayNumber, programmeStart, recounts, soreAfterRecount, stopHeld, type Person, type Recounts,
} from '@/entities/programme';
import { feelings } from '@/entities/relief';

import { recoveryNow } from './programme-recovery';
import { finished } from './timetable';

function waitingForRecovery(person: Person, now: number, data: Recounts) {
  const today = dayNumber(now);
  const recent = (at: number) => today - dayNumber(at) < 2;
  if (stopHeld(person) || soreAfterRecount(now, data) || (person.felt === 'worse' && recent(programmeStart()))) return true;
  if (feelings().some(entry => entry.feeling === 'worse' && entry.at <= now && recent(entry.at))) return true;
  const { seated, latest } = recoveryNow(person, now);
  if (seated || (latest ?? 0) > 4) return true;
  const started = programmeStart();
  const strength = sessions().filter(s => s.completedAt >= started && s.completedAt <= now && s.source !== 'test'
    && (s.routineId === 'strength' || s.routineId === 'strength_start')
    && (finished(s) || s.feedback === 'hard' || (s.inSessionPain ?? 0) > 4))
    .sort((a, b) => b.completedAt - a.completedAt)[0];
  if (!strength) return data.strengthHurtAt != null;
  if (strength.feedback === 'hard' || (strength.inSessionPain ?? 0) > 4 || recent(strength.completedAt)) return true;
  const startedAt = strength.startedAt ?? strength.completedAt - strength.minutes * 60000;
  return data.strengthHurtAt != null && startedAt <= data.strengthHurtAt;
}

export function recountStatus(person: Person, entitled: boolean, now: number, data = recounts()) {
  const last = data.counts.at(-1) ?? { at: programmeStart(), value: person.raises };
  if (last.value == null) return null;
  const previous = data.counts.at(-2)?.value ?? null;
  const due = atDay(last.at, 28);
  const count = { previous, value: last.value, due };
  if (now < due) return { ...count, action: 'wait' as const, prompt: false };
  if (waitingForRecovery(person, now, data)) return { ...count, action: 'hold' as const, prompt: false };
  if (!entitled) return { ...count, action: 'unlock' as const, prompt: false };
  return { ...count, action: 'count' as const, prompt: data.laterAt == null || now >= atDay(data.laterAt, 7) };
}
