import type { Person, Programme, ProgrammeSession, Slot, Weekday, When } from './types';

export const week: readonly Weekday[] = [1, 2, 3, 4, 5, 6, 0];
export const slotOf = (when: When): Slot | null => when === 'varies' ? null : when;

export function spread(pool: readonly Weekday[], count: number, later = false, avoid: readonly Weekday[] = []): Weekday[] {
  const indices = week.map((day, i) => pool.includes(day) ? i : -1).filter(i => i >= 0);
  if (indices.length <= count) return indices.map(i => week[i]);
  const choices: number[][] = [[]];
  for (const i of indices) choices.push(...choices.filter(days => days.length < count).map(days => [...days, i]));
  const uneven = (days: number[]) => days.reduce((sum, d, i) => sum + ((days[i + 1] ?? days[0] + 7) - d) ** 2, 0);
  const overlap = (days: number[]) => days.filter(i => avoid.includes(week[i])).length;
  return choices.filter(days => days.length === count).sort((a, b) =>
    overlap(a) - overlap(b) || uneven(a) - uneven(b) || a[0] - b[0] || (later ? -1 : 1) * (a[count - 1] - b[count - 1]),
  )[0].map(i => week[i]);
}

export function startingStrength(pool: readonly Weekday[], count = 3): Weekday[] {
  const days = spread(pool, count);
  return days.some(day => days.includes((day + 1) % 7 as Weekday))
    ? startingStrength(pool, count - 1) : days;
}

export function dayNumber(at: number) {
  const d = new Date(at);
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
}

export function raceDays(person: Person, now: number) {
  if (!person.raceDate) return null;
  const days = Date.parse(`${person.raceDate}T00:00:00Z`) / 86400000 - dayNumber(now);
  return Number.isFinite(days) && days >= 0 ? days : null;
}

export function atDay(now: number, offset: number, minutes = 0) {
  const d = new Date(now);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + offset, 0, minutes).getTime();
}

export type Appointment = { session: ProgrammeSession; start: number };

export function appointmentEnd({ start, session }: Appointment) {
  return start + (session.role === 'before' ? session.lead : 60) * 60000;
}

export function appointments({ person, sessions }: Programme, day: number, started = day): Appointment[] {
  const weekday = new Date(day).getDay() as Weekday;
  const elapsed = dayNumber(day) - dayNumber(started);
  return sessions.flatMap(session => {
    if (session.at == null || !session.days?.includes(weekday)) return [];
    if (session.fromWeek === 2 && elapsed < 7) return [];
    if (session.role === 'strength' && (person.felt === 'worse' && elapsed < 2 || (raceDays(person, day) ?? Infinity) <= 7)) return [];
    return [{ session, start: atDay(day, 0, session.at - session.lead) }];
  }).sort((a, b) => a.start - b.start);
}

export function nextOf(programme: Programme, now: number, started = now, done: readonly string[] = []) {
  const today = appointments(programme, now, started).filter(a => !done.includes(a.session.id));
  const due = today.find(a => appointmentEnd(a) >= now);
  if (due) return due;
  const last = today.at(-1);
  if (last?.session.role === 'before' || last?.session.role === 'break') {
    const after = programme.sessions.find(s => s.role === (last.session.role === 'before' ? 'after' : 'evening'));
    if (after && !done.includes(after.id)) return { session: after, start: null };
  }
  if (last) return last;
  const flexible = programme.sessions.find(s => s.at == null && s.role !== 'strength' && !done.includes(s.id)
    && (s.days == null || s.days.includes(new Date(now).getDay() as Weekday)) && !['after', 'evening', 'relief'].includes(s.role));
  if (flexible) return { session: flexible, start: null };
  for (let i = 1; i <= 14; i++) {
    const next = appointments(programme, atDay(now, i), started)[0];
    if (next) return next;
  }
  const first = programme.sessions.find(s => s.role !== 'strength' && !done.includes(s.id));
  return first ? { session: first, start: null } : null;
}
