import type { BodyPart } from '@/shared/config';
import type { Translate } from '@/shared/lib/i18n';

export type LibraryPart = BodyPart | 'hip' | 'shin' | 'knee';

const MOVES: Record<LibraryPart, readonly string[]> = {
  heel: ['fascia_stretch', 'foot_roll', 'sole_massage'],
  arch: ['short_foot_seated', 'short_foot_double', 'short_foot_single', 'band_inversion', 'heel_toe_walk'],
  calf: [
    'calf_stretch_straight', 'calf_stretch_bent', 'heel_raise_towel', 'heel_raise_plain', 'heel_raise_double',
    'heel_raise_seated', 'heel_raise_hold', 'heel_drop_straight', 'pogo_hops',
  ],
  ankle: ['ankle_rocks', 'single_leg_hold', 'eyes_closed_stand', 'balance_pillow', 'knee_to_wall'],
  toes: ['big_toe_lift', 'toe_spread', 'towel_scrunch'],
  shin: ['tibialis_raise'],
  knee: ['step_down'],
  hip: ['hip_abduction'],
};

export const PARTS = Object.keys(MOVES) as LibraryPart[];

export function libraryPartOf(id: string): LibraryPart | null {
  return PARTS.find((part) => MOVES[part].includes(id)) ?? null;
}

export function partLabel(t: Translate, part: LibraryPart): string {
  return part === 'shin' || part === 'hip' || part === 'knee'
    ? t(`quick.part.${part}`)
    : t(`home.today.part.${part}`);
}
