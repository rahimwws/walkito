import type { ExerciseStep } from '@/shared/config';

export type ExerciseSide = 'left' | 'right' | 'both' | null;

const BILATERAL = new Set([
  'heel_raise_double', 'heel_raise_hold', 'heel_raise_seated', 'pogo_hops', 'eyes_closed_stand',
  'calf_stretch_bent', 'short_foot_double', 'big_toe_lift', 'toe_spread', 'tibialis_raise',
  'heel_toe_walk', 'breathing_reset', 'barefoot_home',
  'big_toe_press', 'march_heel_raise', 'side_hop_hold', 'split_step',
]);

export function dosePerSide(id: string) {
  return !BILATERAL.has(id);
}

export function mirroredFor(side: ExerciseSide | undefined, drawn: ExerciseStep['drawnSide'] = 'right'): boolean {
  return (side === 'left' || side === 'right') && (drawn === 'left' || drawn === 'right') && side !== drawn;
}
