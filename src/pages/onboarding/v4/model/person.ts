import type { Person, Slot, When } from '@/entities/programme';
import { activityTime, answers, type Place, type Step } from './flow';

export const slots = {
  t_run: { days: [2, 4, 6], minutes: 420 },
  t_play: { days: [3, 6], minutes: 1140 },
  t_gym: { days: [1, 3, 5], minutes: 1080 },
  t_shift: { days: [1, 2, 3, 4, 5], minutes: 780 },
  t_wake: { days: [0, 1, 2, 3, 4, 5, 6], minutes: 420 },
  t_any: { days: [1, 3, 5], minutes: 1200 },
} satisfies Partial<Record<Step, Slot>>;
export type TimeStep = keyof typeof slots;
export const strengthDays = { one: 1, two: 2, three: 3 } as const;

export function startingSlot(place: Place, id: TimeStep): Slot {
  if (id !== 't_wake') return slots[id];
  for (const frame of place.trail.slice(0, place.index + 1)) {
    if (frame.value !== 'set' || !activityTime(frame.id)) continue;
    const { minutes } = frame.slot ?? slots[frame.id];
    if (minutes < 8 * 60) return { ...slots.t_wake, minutes: (minutes + 23 * 60) % (24 * 60) };
  }
  return slots.t_wake;
}

export function dayKey(day: Date): string {
  return [
    day.getFullYear(),
    String(day.getMonth() + 1).padStart(2, '0'),
    String(day.getDate()).padStart(2, '0'),
  ].join('-');
}

export function raceGroup(key: string, today = new Date()) {
  const days = (Date.parse(key) - Date.parse(dayKey(today))) / 86400000;
  return days < 28 ? 'soon' : days <= 84 ? 'mid' : 'far';
}

export function personOf(place: Place): Person {
  const a = answers(place);
  const frame = (id: Step) => place.trail.slice(0, place.index + 1).find((f) => f.id === id);
  const when = (id: TimeStep): When =>
    a[id] === 'varies' ? 'varies' : a[id] === 'set' ? (frame(id)?.slot ?? startingSlot(place, id)) : null;
  const wake = when('t_wake');
  const hurt = Object.values(a).includes('hurt');
  if (!a.came) throw new Error('missing-goal');
  return {
    v: 4,
    came: a.came,
    sport: a.sport ?? null,
    name: a.name === 'typed' ? (frame('name')?.who?.trim() ?? '') : '',
    where: a.where ?? [],
    side: a.where ? (frame('where')?.side ?? 'both') : null,
    hurtsWhen: a.when ?? null,
    firstPain: frame('first_pain')?.pain ?? null,
    long: a.long ?? null,
    tried: a.tried ?? [],
    safety: a.safety ?? [],
    doctorChecked: a.doctor === 'cleared',
    runGoal: a.run_goal ?? null,
    raceDate: a.run_date === 'none' ? null : (frame('run_date')?.race ?? null),
    sprain: a.sprain ?? null,
    gymGoal: a.gym_goal ?? null,
    job: a.job ?? null,
    shiftHours: a.shift_hours ?? null,
    evening: a.evening ?? null,
    flatNow: a.flat_now ?? null,
    raises: a.try_raises === 'skip' ? null : (frame('try_raises')?.raises ?? null),
    toe: a.try_toe === 'hurt' ? null : (a.try_toe ?? null),
    felt: hurt ? 'worse' : (a.try_felt ?? null),
    sportAt: when('t_run') ?? when('t_play') ?? when('t_gym'),
    shiftAt: when('t_shift'),
    anyAt: when('t_any'),
    wakeAt: wake === 'varies' ? wake : (wake?.minutes ?? null),
    strengthDays: a.dose ? strengthDays[a.dose] : null,
    minutes: a.minutes ? ({ m2: 2, m5: 5, m10: 10 } as const)[a.minutes] : null,
    kit: a.kit?.filter((x) => x !== 'none') ?? null,
    reminders: a.push === 'both' || a.push === 'reminders',
    offers: a.push === 'both' || a.push === 'offers',
  };
}
