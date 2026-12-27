import { dosePerSide } from '@/shared/lib/exercise-side';

import { doseTimeline, timelineSeconds, type PlanDose } from './timeline';

export * from './timeline';

export const HEEL_RAISE_TEMPO = { up: 3, hold: 2, down: 3 };
export const ANKLE_ROCKS = { sets: 2, reps: 10, repSec: 2.5 };
const raises = { sets: 3, reps: 8, tempo: HEEL_RAISE_TEMPO };
const doses = {
  heel_raise_plain: raises,
  heel_raise_towel: raises,
  heel_raise_step: { sets: 3, reps: 8, repSec: 8 },
  big_toe_press: { sets: 2, reps: 10, repSec: 7 },
  march_heel_raise: { sets: 1, holdSec: 60 },
  ankle_rocks: ANKLE_ROCKS,
  split_squat: { sets: 2, reps: 8, repSec: 3.6 },
  side_hop_hold: { sets: 2, reps: 6, repSec: 2.8 },
  star_reach: { sets: 1, reps: 2, repSec: 9.8 },
  split_step: { sets: 2, reps: 4, repSec: 2.4 },
  pogo_hops: { sets: 2, reps: 10, repSec: 0.4 },
  tibialis_raise: { sets: 3, reps: 10, repSec: 3.7 },
} satisfies Record<string, Omit<PlanDose, 'perSide'>>;

export type CountedMove = keyof typeof doses;

export function selectedDose(id: string): PlanDose | null {
  if (!Object.hasOwn(doses, id)) return null;
  return { ...doses[id as CountedMove], perSide: dosePerSide(id) };
}

export function doseSeconds(dose: PlanDose): number {
  return timelineSeconds(doseTimeline(dose));
}

export const IMPACT_MOVES: ReadonlySet<string> = new Set(['pogo_hops', 'side_hop_hold', 'split_step']);
export const ACHILLES_RELIEF = ['heel_raise_seated', 'heel_raise_double', 'heel_raise_hold'] as const;

export function moveKeys(ids: readonly string[]) {
  return ids.map((id, index) => ids.indexOf(id) === index ? id : `${id}:${index}`);
}
