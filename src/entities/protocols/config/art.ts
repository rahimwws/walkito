import type { ImageSourcePropType } from 'react-native';

import { exerciseCovers, ROUTINE_STILLS } from '@/shared/config';
import type { FluentName } from '@/shared/ui/fluent-icon';

import type { ProtocolId } from '../model/protocols';

export const PROTOCOL_ART: Readonly<Record<ProtocolId, ImageSourcePropType>> = {
  pre_run_calm: ROUTINE_STILLS.pre_run,
  pre_basketball: ROUTINE_STILLS.basketball,
  strength_start: ROUTINE_STILLS.strength,
  balance: exerciseCovers.single_leg_hold,
  after_shift: ROUTINE_STILLS.first_steps,
  foot_balance: ROUTINE_STILLS.first_steps,
  flare: ROUTINE_STILLS.flare,
  pre_run: ROUTINE_STILLS.pre_run,
  pre_gym: ROUTINE_STILLS.pre_gym,
  pre_football: ROUTINE_STILLS.pre_football,
  pre_tennis: ROUTINE_STILLS.pre_tennis,
  strength: ROUTINE_STILLS.strength,
  post_run: ROUTINE_STILLS.post_run,
  at_work: ROUTINE_STILLS.at_work,
  morning: ROUTINE_STILLS.morning,
  first_steps: ROUTINE_STILLS.first_steps,
};

/**
 * Each routine's emoji, a Fluent one (`@/shared/ui/fluent-icon`) beside its
 * title. Here with the art, rather than in the Library page, so the small
 * cards on Today wear the same picture and the same emoji.
 *
 * What the moment is, never how bad it is: the herb for easing a flare, the
 * spark before a run, the shoe after it, the briefcase at work and the sunrise
 * before the first step.
 */
export const PROTOCOL_ICONS: Readonly<Record<ProtocolId, FluentName>> = {
  pre_run_calm: 'shoe',
  pre_basketball: 'bolt',
  strength_start: 'strength',
  balance: 'balance',
  after_shift: 'relief',
  foot_balance: 'foot',
  flare: 'relief',
  pre_run: 'bolt',
  pre_gym: 'strength',
  pre_football: 'shoe',
  pre_tennis: 'target',
  strength: 'strength',
  post_run: 'shoe',
  at_work: 'briefcase',
  morning: 'morning',
  first_steps: 'sunrise',
};
