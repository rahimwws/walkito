/**
 * The paper each exercise drawing is painted on: the median of the light
 * pixels along the edges of its steps, sampled from the files in
 * `assets/exercise-art`. The player fills the screen around the drawing with
 * it, so a 4:3 picture reads as one full-bleed surface. The same in both
 * schemes: it is the drawing's own colour.
 */
export const EXERCISE_PAPER: Readonly<Record<string, string>> = {
  ankle_rocks: '#F8F3ED',
  balance_pillow: '#F5F3E8',
  band_inversion: '#F7F3EC',
  barefoot_home: '#F8F3ED',
  big_toe_lift: '#FAF2EB',
  big_toe_press: '#F8F3ED',
  heel_raise_step: '#F8F3ED',
  march_heel_raise: '#F8F3ED',
  side_hop_hold: '#F8F3ED',
  split_squat: '#F8F3ED',
  split_step: '#F8F3ED',
  star_reach: '#F8F3ED',
  breathing_reset: '#F7EEE5',
  calf_stretch_bent: '#F7F2EB',
  calf_stretch_straight: '#F8F7F1',
  eyes_closed_stand: '#F8F3EE',
  fascia_stretch: '#F9F3ED',
  foot_roll: '#F9F3EE',
  heel_drop_straight: '#F8F3ED',
  heel_raise_double: '#F6EDE5',
  heel_raise_hold: '#F9F3EE',
  heel_raise_plain: '#F8F2E8',
  heel_raise_seated: '#F9F5F0',
  heel_raise_towel: '#FDF6ED',
  heel_toe_walk: '#FEF6F0',
  hip_abduction: '#FDF7F0',
  knee_to_wall: '#FDF5F1',
  pogo_hops: '#F8F3ED',
  retest_calf_raise: '#F8F3E9',
  short_foot_double: '#FAF6EF',
  short_foot_seated: '#F9F4F0',
  short_foot_single: '#FAF6F0',
  single_leg_hold: '#FDF5EF',
  sole_massage: '#F9F0EA',
  step_down: '#FDF6F4',
  tibialis_raise: '#F9F4EE',
  toe_spread: '#F8F3ED',
  towel_scrunch: '#FAF2E7',
};

/** Paper for a drawing the table has not met yet. */
export const DEFAULT_PAPER = '#F9F4ED';
