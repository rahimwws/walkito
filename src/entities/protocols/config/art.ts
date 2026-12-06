import type { ImageSourcePropType } from 'react-native';

import { ROUTINE_STILLS } from '@/shared/config';
import type { FluentName } from '@/shared/ui/fluent-icon';

import type { ProtocolId } from '../model/protocols';

/**
 * One bright still per protocol, behind its card: the same model, room and light
 * as the step photographs of the moves inside it, so a routine and its moves
 * read as one set. They come from the photo manifest
 * (`scripts/exercise-photos.mjs`, `ROUTINE_STILLS`), 4:3, with the subject
 * centred because the card crops from the centre in both of its shapes.
 *
 * A routine the manifest has no still for wears another routine's rather than
 * an empty frame.
 */
function still(id: string): ImageSourcePropType {
  return ROUTINE_STILLS[id] ?? Object.values(ROUTINE_STILLS)[0];
}

export const PROTOCOL_ART: Readonly<Record<ProtocolId, ImageSourcePropType>> = {
  flare: still('flare'),
  pre_run: still('pre_run'),
  post_run: still('post_run'),
  at_work: still('at_work'),
  morning: still('morning'),
  // The morning's other routine has its own still; the morning's until it does.
  first_steps: ROUTINE_STILLS.first_steps ?? still('morning'),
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
  flare: 'relief',
  pre_run: 'bolt',
  post_run: 'shoe',
  at_work: 'briefcase',
  morning: 'morning',
  first_steps: 'sunrise',
};
