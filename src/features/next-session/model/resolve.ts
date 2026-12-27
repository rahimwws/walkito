import { PROTOCOLS_BY_ID, routineLocked } from '@/entities/protocols/routines';

import { reliefFor, type ReliefFacts } from './pick';
import { sessionOf } from './session';
import type { Moment } from './timetable';

type Conditions = {
  urgent: boolean;
  gentle: boolean;
  seatedOnly: boolean;
  entitled: boolean;
  looking: boolean;
  zones?: ReliefFacts['zones'];
  avoidLoad?: boolean;
};

export function resolveMoment(moment: Moment, conditions: Conditions, limits: Parameters<typeof sessionOf>[1]) {
  if (conditions.urgent || routineLocked(PROTOCOLS_BY_ID[moment], conditions)) return null;
  const pick = reliefFor({
    how: moment, zones: conditions.zones ?? [], morningReminder: true, gentle: conditions.gentle,
    seatedOnly: conditions.seatedOnly, avoidLoad: conditions.avoidLoad,
  });
  if (pick.kind !== 'protocol') return null;
  const session = sessionOf(pick, limits);
  return session.steps.length && !routineLocked(session, conditions) ? { id: pick.id, session } : null;
}
