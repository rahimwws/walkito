import { ZONE_LABEL_KEYS, type LegZone } from '@/entities/leg-zone/relief';
import { openToEveryone, PROTOCOLS_BY_ID, routineLocked } from '@/entities/protocols/routines';
import type { Translate } from '@/shared/lib/i18n';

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
  const requested = moment === 'aching' ? { free: false, everyone: openToEveryone(moment) } : PROTOCOLS_BY_ID[moment];
  if (conditions.urgent || routineLocked(requested, conditions)) return null;
  const pick = reliefFor({
    how: moment, zones: conditions.zones ?? [], morningReminder: true, gentle: conditions.gentle,
    seatedOnly: conditions.seatedOnly, avoidLoad: conditions.avoidLoad,
  });
  const session = sessionOf(pick, limits);
  const id = pick.kind === 'protocol' ? pick.id : 'aching' as const;
  return session.steps.length && !routineLocked(session, conditions) ? { id, session } : null;
}

export function momentLabel(t: Translate, moment: Moment, zones: readonly LegZone[], sameToday = false) {
  if (moment !== 'aching') return t(`relief.how.${moment}`);
  const spot = zones.map(zone => t(ZONE_LABEL_KEYS[zone])).join(', ') || t('relief.card.zonesTitle');
  return sameToday ? t('nextSession.same', { spot }) : spot;
}
