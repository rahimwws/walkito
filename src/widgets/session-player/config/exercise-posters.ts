import type { ImageSourcePropType } from 'react-native';

import { stepsFor } from '@/shared/config';

/**
 * A still of each exercise, for wherever the move is named before it plays: a
 * row in today's moves, the next-move chip, a routine's circles.
 *
 * The first step photo, so a row shows the same bright model the player does.
 * The drawings below are the older picture, kept for the two onboarding
 * screens that still draw one and for a move that has no photograph.
 */

const ILLUSTRATIONS: Readonly<Record<string, ImageSourcePropType>> = {
  ankle_rocks: require("@assets/exercise-illustrations/ankle_rocks.webp"),
  balance_pillow: require("@assets/exercise-illustrations/balance_pillow.webp"),
  band_inversion: require("@assets/exercise-illustrations/band_inversion.webp"),
  big_toe_lift: require("@assets/exercise-illustrations/big_toe_lift.webp"),
  calf_stretch_bent: require("@assets/exercise-illustrations/calf_stretch_bent.webp"),
  calf_stretch_straight: require("@assets/exercise-illustrations/calf_stretch_straight.webp"),
  eyes_closed_stand: require("@assets/exercise-illustrations/eyes_closed_stand.webp"),
  fascia_stretch: require("@assets/exercise-illustrations/fascia_stretch.webp"),
  foot_roll: require("@assets/exercise-illustrations/foot_roll.webp"),
  heel_drop_straight: require("@assets/exercise-illustrations/heel_drop_straight.webp"),
  heel_raise_double: require("@assets/exercise-illustrations/heel_raise_double.webp"),
  heel_raise_hold: require("@assets/exercise-illustrations/heel_raise_hold.webp"),
  heel_raise_plain: require("@assets/exercise-illustrations/heel_raise_plain.webp"),
  heel_raise_towel: require("@assets/exercise-illustrations/heel_raise_towel.webp"),
  hip_abduction: require("@assets/exercise-illustrations/hip_abduction.webp"),
  knee_to_wall: require("@assets/exercise-illustrations/knee_to_wall.webp"),
  pogo_hops: require("@assets/exercise-illustrations/pogo_hops.webp"),
  short_foot_double: require("@assets/exercise-illustrations/short_foot_double.webp"),
  short_foot_seated: require("@assets/exercise-illustrations/short_foot_seated.webp"),
  short_foot_single: require("@assets/exercise-illustrations/short_foot_single.webp"),
  single_leg_hold: require("@assets/exercise-illustrations/single_leg_hold.webp"),
  step_down: require("@assets/exercise-illustrations/step_down.webp"),
};

/** The drawing for an exercise, or null when it has none yet. */
export function illustrationFor(exerciseId: string): ImageSourcePropType | null {
  return ILLUSTRATIONS[exerciseId] ?? null;
}

/** What a row of moves shows: the photograph, else the drawing. */
export function thumbFor(exerciseId: string): ImageSourcePropType | null {
  return posterFor(exerciseId) ?? illustrationFor(exerciseId);
}

/** The first step's photo for an exercise, or null when it has none. */
export function posterFor(exerciseId: string): ImageSourcePropType | null {
  return stepsFor(exerciseId)?.[0]?.image ?? null;
}
