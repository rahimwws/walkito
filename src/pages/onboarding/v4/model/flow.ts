import type { Person, Slot } from '@/entities/programme';
import { choices } from './choices';

export type Step = keyof typeof choices;
export type End = 'home_stop' | 'pay';
type Multi = 'where' | 'tried' | 'safety' | 'kit';
export type PickOf<K extends Step> = Exclude<(typeof choices)[K][number], 'other_reason'>;
export type Answers = { [K in Step]?: K extends Multi ? readonly PickOf<K>[] : PickOf<K> };
export type Input = {
  value?: string | readonly string[];
  side?: Person['side'];
  pain?: number;
  raises?: number;
  who?: string;
  race?: string;
  slot?: Slot;
};
export type Frame = Input & { id: Step };
export type Place = { trail: readonly Frame[]; index: number };

export function activityTime(id: Step) {
  return id === 't_run' || id === 't_play' || id === 't_gym' || id === 't_shift';
}

export function multiple(id: Step): id is Multi {
  return id === 'where' || id === 'tried' || id === 'safety' || id === 'kit';
}

const heel = (a: Answers) => a.where?.includes('heel') || a.where?.includes('arch');
const achilles = (a: Answers) => a.where?.includes('achilles');
const toes = (a: Answers) => a.where?.includes('ball') || a.where?.includes('toes');
const athlete = (a: Answers) => a.came === 'run' || a.came === 'play' || a.came === 'gym';
const match = (s: Answers['sport']) => s === 'football' || s === 'tennis' || s === 'basketball';
const work = (a: Answers) => a.job && a.job !== 'home';
export const footBalance = (a: Answers) =>
  (a.came === 'flat' || a.came === 'other') && !a.where?.length && !a.sport && !a.job;
const step = (a: Answers) =>
  (athlete(a) && !a.where) || a.minutes === 'm10' || a.came === 'flat' || a.came === 'other';
const band = (a: Answers) => a.flat_now === 'roll' || a.where?.includes('inner_ankle');
const danger = (a: Answers) => a.safety?.some((x) => x !== 'numb' && x !== 'none');

export function options(id: Step, a: Answers): string[] {
  return (choices[id] as readonly string[]).filter((option) => {
    if (option === 'other_reason') {
      if (id === 'sprain') return match(a.sport) && a.entry === a.sport;
      return (
        a.entry ===
        (
          { where: 'pain', run_goal: 'run', gym_goal: 'gym', job: 'feet', flat_now: 'flat' } as Partial<
            Record<Step, string>
          >
        )[id]
      );
    }
    if (id === 'sport') return match(option as Answers['sport']) || a.came === 'pain';
    if (id === 'minutes' && footBalance(a)) return option !== 'm2';
    if (id === 'kit')
      return option === 'none' || (option === 'ball' ? heel(a) : option === 'step' ? step(a) : band(a));
    return true;
  });
}

export function toggle(id: Step, current: readonly string[], value: string): readonly string[] {
  if (current.includes(value)) return current.filter((x) => x !== value);
  if (value === 'none') return ['none'];
  if (id === 'where' && current.length >= 3) return current;
  return [...current.filter((x) => x !== 'none'), value];
}

type Route = (a: Answers) => Step | End;
const pain: Route = (a) => (heel(a) ? 'first_pain' : 'long');
const afterSafety: Route = (a) => {
  if (!a.where) return a.safety?.some((flag) => flag !== 'none') ? 'try_seated' : 'try_shoes';
  if (a.came === 'feet') return 'v_shift_proof';
  if (athlete(a)) return 'v_sore_sport';
  return heel(a) && !achilles(a) ? 'v_heel' : 'v_spot';
};
const tryMove: Route = (a) => {
  if (achilles(a)) return 'try_seated';
  return heel(a) ? 'try_stretch' : toes(a) ? 'try_toe' : 'try_seated';
};
const time: Route = (a) => {
  if (a.came === 'run' || a.sport === 'run') return 't_run';
  if (match(a.sport)) return 't_play';
  if (a.came === 'gym' || a.sport === 'gym') return 't_gym';
  if (work(a)) return 't_shift';
  return a.came === 'pain' ? 't_wake' : 't_any';
};
const load: Route = (a) => (heel(a) ? 't_wake' : athlete(a) && !a.where ? 'dose' : 'minutes');
const routes: Record<Step, Step | End | Route> = {
  entry: (a) => {
    if (a.entry === 'pain') return 'where';
    if (a.entry === 'flat') return 'flat_now';
    if (a.entry === 'feet') return 'job';
    if (a.entry === 'run') return 'run_goal';
    if (a.entry === 'gym') return 'gym_goal';
    return a.entry === 'none' ? 'came' : 'sprain';
  },
  came: (a) => {
    switch (a.came) {
      case 'pain':
        return 'where';
      case 'flat':
        return 'flat_now';
      case 'feet':
        return 'job';
      case 'run':
        return 'run_goal';
      case 'play':
        return 'sport';
      case 'gym':
        return 'gym_goal';
      default:
        return 'hurts';
    }
  },
  where: (a) => (a.came === 'pain' ? 'when' : pain(a)),
  when: (a) => (a.when === 'long_day' ? 'job' : a.when === 'sport' ? 'sport' : pain(a)),
  run_goal: (a) =>
    a.run_goal === '10k' || a.run_goal === 'half' ? 'run_date' : a.run_goal === 'back' ? 'v_run_new' : 'v_run_5',
  run_date: (a) => (a.run_goal === 'half' ? 'v_run_half' : 'v_run_10'),
  v_run_5: 'hurts',
  v_run_10: 'hurts',
  v_run_half: 'hurts',
  v_run_new: 'hurts',
  sport: (a) => (a.came === 'play' ? 'sprain' : pain(a)),
  sprain: (a) => (a.sport === 'football' ? 'v_football' : a.sport === 'tennis' ? 'v_tennis' : 'v_basketball'),
  v_football: 'hurts',
  v_tennis: 'hurts',
  v_basketball: 'hurts',
  gym_goal: (a) =>
    a.gym_goal === 'calves' ? 'v_gym_calves' : a.gym_goal === 'squat' ? 'v_gym_squat' : 'v_gym_steady',
  v_gym_calves: 'hurts',
  v_gym_squat: 'hurts',
  v_gym_steady: 'hurts',
  job: (a) => (a.came === 'pain' ? pain(a) : work(a) ? 'shift_hours' : 'evening'),
  shift_hours: (a) => {
    if (a.job === 'cafe') return 'v_shift_cafe';
    if (a.job === 'hospital') return 'v_shift_hospital';
    return a.job === 'site' ? 'v_shift_site' : 'evening';
  },
  v_shift_cafe: 'evening',
  v_shift_hospital: 'evening',
  v_shift_site: 'evening',
  evening: (a) => (a.evening === 'foot' ? 'where' : a.evening === 'fine' ? 'try_shoes' : 'safety'),
  flat_now: (a) => (a.flat_now === 'ache' ? 'where' : 'v_flat'),
  v_flat: 'try_toe',
  hurts: (a) => (a.hurts === 'yes' ? 'where' : a.came === 'other' ? 'try_toe' : 'try_raises'),
  first_pain: 'long',
  long: (a) => (a.long === 'weeks' || athlete(a) ? 'safety' : 'tried'),
  tried: 'safety',
  safety: (a) => (danger(a) ? 'doctor' : afterSafety(a)),
  doctor: (a) => (a.doctor === 'ok' ? 'home_stop' : afterSafety(a)),
  v_heel: 'try_stretch',
  v_spot: tryMove,
  v_sore_sport: tryMove,
  v_shift_proof: tryMove,
  try_stretch: (a) => (a.try_stretch === 'done' ? 'try_felt' : 'name'),
  try_seated: (a) => (a.try_seated === 'done' ? 'try_felt' : 'name'),
  try_felt: (a) => (a.try_felt === 'worse' ? 'v_softer' : a.try_stretch === 'done' && !athlete(a) ? 'v_morning' : 'name'),
  v_softer: 'name',
  v_morning: 'name',
  try_raises: (a) => (a.try_raises === 'skip' ? 'name' : 'v_start'),
  v_start: 'name',
  try_toe: 'v_toe',
  v_toe: 'name',
  try_shoes: (a) => (work(a) ? 'v_work' : 'name'),
  v_work: 'name',
  name: time,
  t_run: load,
  t_play: load,
  t_gym: load,
  t_shift: load,
  t_any: load,
  t_wake: 'minutes',
  dose: (a) => (a.came === 'gym' ? 'push' : 'kit'),
  minutes: (a) => (a.minutes !== 'm2' && (step(a) || heel(a) || band(a)) ? 'kit' : 'push'),
  kit: 'push',
  push: 'loader',
  loader: 'plan',
  plan: (a) => (a.where || !athlete(a) ? 'trust_care' : 'trust_sport'),
  trust_care: 'pay',
  trust_sport: 'pay',
};

export function next(id: Step, a: Answers): Step | End {
  if (a[id] === 'hurt') return 'v_softer';
  const route = routes[id];
  return typeof route === 'string' ? route : route(a);
}

export function start(entry: PickOf<'entry'> = 'none'): Place {
  return { trail: [{ id: 'entry', value: entry }, { id: next('entry', { entry }) as Step }], index: 1 };
}

export function answers({ trail, index }: Place): Answers {
  const a: Answers = Object.fromEntries(trail.slice(0, index + 1).map((f) => [f.id, f.value]));
  const link = a.entry;
  if (link && link !== 'none') {
    if (link === 'football' || link === 'tennis' || link === 'basketball') {
      a.came = 'play';
      a.sport = link;
    } else a.came = link;
  }
  return a;
}

export function edit(place: Place, patch: Input): Place {
  const { index, trail } = place;
  const frame = { ...trail[index], ...patch };
  if (JSON.stringify(frame) === JSON.stringify(trail[index])) return place;
  const updated = [...trail.slice(0, index), frame];
  const wake = trail[index + 1];
  if (activityTime(frame.id) && wake?.id === 't_wake') updated.push(wake);
  return { index, trail: updated };
}

export function back(place: Place): Place {
  return { ...place, index: Math.max(1, place.index - 1) };
}

export function forward(place: Place): Place | End {
  const { index, trail } = place;
  const { id, value } = trail[index];
  if (value === 'other_reason') return start();
  const to = next(id, answers(place));
  if (to === 'pay' || to === 'home_stop') return to;
  return {
    index: index + 1,
    trail: trail[index + 1]?.id === to ? trail : [...trail.slice(0, index + 1), { id: to }],
  };
}

const branching = new Set<Step>([
  'came',
  'where',
  'when',
  'run_goal',
  'sport',
  'gym_goal',
  'job',
  'evening',
  'flat_now',
  'hurts',
  'long',
  'safety',
  'doctor',
  'try_stretch',
  'try_seated',
  'try_felt',
  'try_raises',
  'try_shoes',
  'minutes',
]);
const lengths = new Map<string, number>();

export function remaining(id: Step, a: Answers): number {
  const key = [id, a.came, a.sport, a.job, a.run_goal, !!a.where, !!heel(a), !!achilles(a), !!toes(a), !!band(a),
    a.try_stretch === 'done', !!a.safety?.some((flag) => flag !== 'none')].join(':');
  const known = lengths.get(key);
  if (known != null) return known;
  const values = branching.has(id) ? options(id, a).filter((x) => x !== 'other_reason') : [choices[id][0]];
  let longest = 0;
  for (const value of values) {
    const given = { ...a, [id]: multiple(id) ? [value] : value };
    const to = next(id, given);
    if (to !== 'pay' && to !== 'home_stop') longest = Math.max(longest, 1 + remaining(to, given));
  }
  lengths.set(key, longest);
  return longest;
}
