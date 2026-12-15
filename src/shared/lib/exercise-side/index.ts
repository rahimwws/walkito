import type { ExerciseStep } from '@/shared/config';

export type ExerciseSide = 'left' | 'right' | 'both' | null;

export function mirroredFor(side: ExerciseSide | undefined, drawn: ExerciseStep['drawnSide'] = 'right'): boolean {
  return (side === 'left' || side === 'right') && (drawn === 'left' || drawn === 'right') && side !== drawn;
}
