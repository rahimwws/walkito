import { reliefIdsFor } from '@/entities/leg-zone/relief';
import { counted, PROTOCOLS_BY_ID, timedStep, type ProtocolStep } from '@/entities/protocols/routines';
import { HEEL_RAISE_TEMPO, IMPACT_MOVES } from '@/shared/lib/exercise-dose';

import { raceDays, slotOf, spread, startingStrength, week } from './calendar';
import type { Person, Programme, ProgrammeSession, SessionId, Weekday } from './types';

export const heelPain = (p: Person) => p.where.includes('heel') || p.where.includes('arch');
export const protectedFeet = (p: Person) => p.safety.includes('numb') || p.safety.includes('diabetes');
export const seated = (p: Person) => p.safety.some(flag => flag !== 'none') || (p.firstPain ?? 0) >= 6;
export const sore = (p: Person) => p.where.length > 0;
export const soreToes = (p: Person) => p.where.includes('toes') || p.where.includes('ball');
export const towelAllowed = (p: Person) => heelPain(p) && !soreToes(p) && !p.where.includes('achilles');
export const canRoll = (p: Person) => !!p.kit?.includes('ball') && !protectedFeet(p);
export const hurtCounting = (p: Person) => p.felt === 'worse' && !sore(p) && !!sportOf(p);
export const startsOnTwo = (p: Person) => hurtCounting(p) || p.raises != null && p.raises < 10;
export const fresh = (p: Person) => p.long === 'weeks' || p.long === 'months';
export const sportOf = (p: Person) => p.sport ?? (p.came === 'run' || p.came === 'gym' ? p.came : null);
export const allSport = (p: Person) => sportOf(p) !== 'gym' && slotOf(p.sportAt)?.days.length === 7;
const warm = { gym: 'pre_gym', run: 'pre_run', football: 'pre_football', tennis: 'pre_tennis', basketball: 'pre_basketball' } as const;

export function otherWarmups({ person, tiles }: Programme) {
  const sport = sportOf(person);
  const calm = sport && tiles.includes('pre_run_calm') ? warm[sport] : null;
  return Object.values(warm).filter(id => id !== calm && !tiles.includes(id));
}

function gentle(p: Person, id: SessionId) {
  if (id === 'at_work') return [timedStep('heel_raise_seated', 120)];
  return canRoll(p) ? [timedStep('foot_roll', 60), timedStep('sole_massage', 60)]
    : [timedStep('sole_massage', 120)];
}

function sittingSteps(p: Person, id: SessionId, target: Person['where']) {
  const raise = 'heel_raise_seated';
  const relief = p.where.includes('achilles') ? raise : 'fascia_stretch';
  if (id === 'strength_start' || id === 'strength') return [timedStep(raise, 110), counted('short_foot_seated')];
  if (id === 'foot_balance' || id === 'balance') return PROTOCOLS_BY_ID.foot_balance.steps;
  if (id === 'at_work') return [timedStep(raise, 120)];
  if (id.startsWith('pre_')) return [timedStep(raise, 60), timedStep(relief === raise ? 'sole_massage' : relief, 60)];
  if (id === 'aching') {
    const moves = reliefIdsFor(target).filter(move =>
      [raise, 'fascia_stretch', 'short_foot_seated', 'big_toe_lift'].includes(move)
      || move === 'band_inversion' && p.kit?.includes('band'));
    return (moves.length ? moves : [raise]).map(move => timedStep(move, moves.length > 1 ? 60 : 120));
  }
  const seconds = id === 'after_shift' ? 120 : 60;
  return [timedStep('sole_massage', seconds), timedStep(relief, seconds)];
}

export function programmeSteps(p: Person, id: SessionId, now: number, level = 0, target = p.where): readonly ProtocolStep[] {
  if (p.felt === 'worse') return gentle(p, id);
  const achilles = p.where.includes('achilles');
  const gym = sportOf(p) === 'gym';
  const band = p.kit?.includes('band') && (p.flatNow === 'roll' || p.where.includes('inner_ankle'));
  const spots = achilles ? p.where : target;
  let steps = id === 'aching' ? reliefIdsFor(spots).map(key => timedStep(key, 60)) : PROTOCOLS_BY_ID[id].steps;
  if (seated(p) && id !== 'first_steps' && id !== 'morning') {
    steps = sittingSteps(p, id, spots);
  } else if (id === 'at_work' && achilles) {
    steps = ['heel_raise_double', 'heel_raise_hold', 'heel_raise_seated'].map(move => timedStep(move, 45));
  } else if (id.startsWith('pre_')) {
    if (achilles) steps = [timedStep('heel_raise_seated', 60), timedStep('heel_raise_double', 60)];
    else if (sore(p)) steps = heelPain(p) ? PROTOCOLS_BY_ID.pre_run_calm.steps
      : [PROTOCOLS_BY_ID.pre_run_calm.steps[0], timedStep('heel_raise_double', 60)];
    else if (p.runGoal === 'back' && id === 'pre_run') steps = [timedStep('march_heel_raise', 60), counted('ankle_rocks', { sets: 1 })];
  } else if (id === 'after_shift' && !canRoll(p)) {
    steps = [timedStep('sole_massage', 120), timedStep(achilles ? 'heel_raise_seated' : 'fascia_stretch', 120)];
  } else if (id === 'post_run' && achilles) steps = reliefIdsFor(['achilles']).map(key => timedStep(key, 60));
  else if (id === 'strength') {
    const raise = startsOnTwo(p) && level === 0 ? 'heel_raise_double'
      : achilles || (!gym && !p.kit?.includes('step')) ? 'heel_raise_plain' : 'heel_raise_step';
    const sets = (raceDays(p, now) ?? Infinity) < 28 ? 2 : 3;
    steps = [counted(raise, { sets, reps: 8, addWeight: (p.raises ?? 0) >= 21 }), ...steps.slice(1).map(step =>
      sets === 2 && step.exerciseId === 'tibialis_raise' ? counted('tibialis_raise', { sets }) : step)];
    if (gym && p.gymGoal === 'squat' && !achilles) steps = [counted('ankle_rocks'), ...steps];
    if (gym && p.gymGoal === 'steady') steps = [steps[0], counted('big_toe_press'), counted('single_leg_hold'), counted('star_reach')];
    steps = steps.map((step, i) => i === steps.length - 1 ? step : { ...step, restAfter: 20, seconds: step.seconds - (step.restAfter ?? 0) + 20 });
  } else if (id === 'strength_start') {
    const raise = level >= 2 && towelAllowed(p) ? counted('heel_raise_towel') : level >= 1
      ? counted(!achilles && p.kit?.includes('step') ? 'heel_raise_step' : 'heel_raise_plain', { sets: level >= 2 && !achilles ? 3 : 2, reps: 8 })
      : counted('heel_raise_double', { sets: 2, tempo: HEEL_RAISE_TEMPO });
    steps = [raise, counted('short_foot_seated')];
  } else if (id === 'foot_balance') {
    const stage = Math.max(level, p.toe === 'yes' ? 1 : 0);
    steps = [counted('big_toe_lift'), counted(stage >= 2 ? 'short_foot_single' : stage === 1 ? 'short_foot_double' : 'short_foot_seated')];
    if (stage >= 2) steps = [...steps, counted('single_leg_hold')];
  } else if (id === 'balance') {
    const hold = level >= 1 ? counted('balance_pillow') : counted('single_leg_hold');
    steps = [{ ...hold, restAfter: 20, seconds: hold.seconds + 20 }, ...steps.slice(1)];
  }
  if (band && !seated(p) && (id === 'foot_balance' || id === 'strength_start')) {
    steps = [...steps, counted('band_inversion', { sets: p.minutes === 5 ? 1 : 3 })];
  }
  const seen = new Set<string>();
  return steps.flatMap(step => {
    if (step.exerciseId === 'fascia_stretch') {
      if (achilles) step = timedStep('heel_raise_seated', id === 'first_steps' ? 120 : step.seconds);
      else if (soreToes(p) && id !== 'first_steps') step = timedStep('short_foot_seated', step.seconds);
    }
    if (step.exerciseId === 'foot_roll' && !canRoll(p)) step = timedStep('sole_massage', step.seconds);
    if (step.exerciseId === 'band_inversion' && !band) return [];
    if (sore(p) && IMPACT_MOVES.has(step.exerciseId)) return [];
    if (seen.has(step.exerciseId)) return [];
    seen.add(step.exerciseId);
    if ((id === 'first_steps' || id === 'flare' || id === 'aching') && step.switchAtHalf && p.side && p.side !== 'both') {
      return { ...step, fixedSide: p.side, switchAtHalf: false, seconds: id === 'first_steps' ? step.seconds / 2 : step.seconds };
    }
    if (id === 'first_steps' && p.minutes === 2 && step.switchAtHalf) return { ...step, seconds: step.seconds / 2 };
    return step;
  });
}

function freeFor(p: Person, first: SessionId): Programme['free'] {
  const sport = sportOf(p);
  const free = (steps: readonly ProtocolStep[], id = first) => ({ id, steps });
  if (p.felt === 'worse') return free(gentle(p, first));
  if (seated(p)) {
    const steps = programmeSteps(p, first, 0).slice(0, 2);
    return free(steps.map(step => ({ ...timedStep(step.exerciseId, 120 / steps.length), fixedSide: step.fixedSide,
      switchAtHalf: step.switchAtHalf })));
  }
  if (sport && sore(p) && p.minutes !== 2) {
    const calm = programmeSteps(p, 'pre_run_calm', 0);
    return free(calm, 'pre_run_calm');
  }
  const steps = programmeSteps(p, first, 0);
  if (first === 'pre_gym' && p.gymGoal === 'calves' && (p.raises ?? 10) >= 10) {
    return free([timedStep('heel_raise_step', 128)], 'strength');
  }
  if (first === 'pre_gym') return free([...steps.slice(0, 2), steps[3]]);
  if (first === 'at_work') return free([steps[0], ...steps.slice(1).map(step => timedStep(step.exerciseId, 40))]);
  if (first === 'pre_run') return free(steps.slice(0, 3));
  if (first === 'pre_football' || first === 'pre_basketball' || first === 'pre_tennis') {
    return free([steps[0], first === 'pre_tennis' ? steps[2] : steps[1], steps.find(s => s.exerciseId === 'star_reach')!]);
  }
  if (first === 'foot_balance') return free(p.toe === 'little'
    ? ['big_toe_lift', 'short_foot_seated', 'short_foot_double'].map(id => timedStep(id, 40))
    : [timedStep('big_toe_lift', 40), timedStep(steps[1].exerciseId, 80)]);
  if (first === 'first_steps') return free([{ ...steps[0], seconds: 60 }, timedStep('sole_massage', 60)]);
  return free(steps.slice(0, 2).map(s => timedStep(s.exerciseId, steps.length === 1 ? 120 : 60)));
}

export function programmeFor(person: Person): Programme {
  const p = person;
  const sport = sportOf(p);
  const job = p.came === 'feet' || p.job != null;
  const flat = p.came === 'flat' || p.came === 'other';
  const pain = sore(p);
  const morning = heelPain(p) ? 'first_steps' : 'aching';
  const sessions: ProgrammeSession[] = [];
  const add = (id: SessionId, role: ProgrammeSession['role'], days: readonly Weekday[] | null = null,
    at: number | null = null, lead = 0, fromWeek: 1 | 2 = 1) => {
    if ((p.minutes === 2 && sessions.length > 0) || sessions.some(s => s.id === id)) return;
    sessions.push({ id, role, days, at, lead, fromWeek });
  };
  const wake = typeof p.wakeAt === 'number' ? p.wakeAt : null;
  const any = slotOf(p.anyAt);
  const shift = slotOf(p.shiftAt);
  const game = slotOf(p.sportAt);
  const startCount = p.minutes === 5 ? 2 : 3;
  const care = () => add(morning, 'morning', wake != null ? week : p.wakeAt === 'varies' ? null : any?.days,
    p.wakeAt === 'varies' ? null : wake ?? any?.minutes);
  let tiles: SessionId[];
  let scene: string;
  if (sport) {
    const gym = sport === 'gym';
    const before = pain ? 'pre_run_calm' : warm[sport];
    if (pain) care();
    add(before, 'before', game?.days, game?.minutes, gym ? 20 : sport === 'run' ? 15 : 30);
    const free = week.filter(d => !game?.days.includes(d));
    const pool = gym || !free.length ? game?.days ?? [] : free;
    const strength = !game ? null : pain ? startingStrength(pool, allSport(p) ? 2 : startCount)
      : spread(pool, allSport(p) ? 2 : p.strengthDays ?? 2, sport === 'run');
    const balance = !seated(p) && (p.sprain === 'once' || p.sprain === 'often');
    if (pain && !balance) add('post_run', 'after', game?.days);
    add(pain ? 'strength_start' : 'strength', 'strength', strength, game?.minutes == null ? null :
      allSport(p) ? Math.min(1439, game.minutes + 90) : game.minutes, 0, pain && fresh(p) ? 2 : 1);
    if (balance) {
      const left = free.filter(day => !strength?.includes(day));
      add('balance', 'balance', game && left.length ? spread(left, 2) : null, left.length ? game?.minutes : null);
    } else if (!gym) add('post_run', 'after', game?.days);
    tiles = pain ? [morning, before, 'flare', balance ? 'balance' : 'post_run', 'aching', 'strength_start', 'at_work']
      : gym ? ['strength', before, 'post_run', 'flare', 'at_work', 'first_steps']
      : sport === 'run' ? [before, 'strength', 'post_run', 'flare', 'first_steps', 'at_work', 'pre_gym']
      : balance ? [before, ...(sport === 'basketball' ? ['balance', 'strength'] as const : ['strength', 'balance'] as const), 'flare', 'post_run', 'first_steps']
      : [before, 'strength', 'post_run', 'flare', 'first_steps', 'at_work'];
    scene = sport === 'basketball' ? 'basketball' : warm[sport];
  } else {
    if (job) {
      if (p.job === 'home') add('after_shift', 'evening', any?.days, any?.minutes);
      else {
        add('at_work', 'break', shift?.days, shift?.minutes);
        add('after_shift', 'evening', shift?.days);
      }
    }
    if (pain) care();
    if (flat || (!pain && (!job || p.job === 'home'))) add('foot_balance', 'foot', any ? spread(any.days, 3) : null, any?.minutes);
    if (pain && !job && !flat) add('flare', 'relief');
    if (pain) {
      const at = any?.minutes ?? wake;
      add('strength_start', 'strength', at == null ? null : startingStrength(any?.days ?? week, startCount), at, 0, fresh(p) ? 2 : 1);
    } else if (p.minutes === 10) {
      const foot = sessions.find(s => s.id === 'foot_balance');
      const days = any ? spread(any.days, 2, false, foot?.days ?? []) : null;
      add('strength', 'strength', days, any?.minutes);
    }
    tiles = job ? ['at_work', 'after_shift', 'flare', morning, 'strength_start', 'aching']
      : pain ? [morning, 'flare', 'aching', 'strength_start', 'at_work', 'post_run']
      : ['foot_balance', 'strength', 'at_work', 'first_steps', 'flare', 'pre_run'];
    scene = job ? (p.job === 'home' ? 'first_steps' : 'at_work_standing') : pain ? 'morning' : 'first_steps';
  }
  tiles = [...new Set([...tiles, ...sessions.map(s => s.id)])].filter(id => id !== 'at_work' || p.job !== 'home');
  return { person, sessions, tiles, scene, free: freeFor(p, sessions[0].id) };
}
