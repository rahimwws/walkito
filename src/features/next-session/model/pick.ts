import { reliefIdsFor, type LegZone } from '@/entities/leg-zone/relief';
import type { ProtocolId } from '@/entities/protocols';
import { PICKED_SETS } from '@/entities/protocols/routines';

/**
 * The relief flow's one decision: from where it hurts and how, which existing
 * session runs. Nothing here is new content: every answer is a protocol from
 * `entities/protocols` or the zone table in `entities/leg-zone`.
 *
 * Pure, so the safety rules that override the chips are tested.
 */

/** The answers to "How does it hurt?", in the order they are shown. */
export const RELIEF_HOWS = ['first_steps', 'flare', 'aching', 'post_run', ...PICKED_SETS] as const;
export type ReliefHow = (typeof RELIEF_HOWS)[number];

export function situationGroup(how: ReliefHow) {
  if (how.startsWith('pre_')) return 'before';
  return how === 'strength' || how === 'at_work' ? 'stronger' : 'pain';
}

export type ReliefPick =
  | { readonly kind: 'protocol'; readonly id: ProtocolId }
  | { readonly kind: 'zones'; readonly ids: readonly string[] };

export type ReliefFacts = {
  readonly how: ReliefHow;
  readonly zones: readonly LegZone[];
  /** Onboarding safety answers that keep everything seated (a fall, a swollen
   * calf, a pop, diabetes). */
  readonly seatedOnly: boolean;
  /** 6/10 or more today (a check-in, or day one's onboarding number). */
  readonly gentle: boolean;
  readonly avoidLoad?: boolean;
  readonly morningReminder?: boolean;
};

/** Above the ankle: the calf, the achilles and the shin. A morning session for
 * these is the zone list rather than three foot moves. */
const LEG_ZONES: ReadonlySet<LegZone> = new Set<LegZone>(['calf', 'soleus', 'achilles', 'tibia', 'tib_ant', 'ankle', 'inner_ankle']);

/** Sessions done sitting or in bed: the only ones a seated-only answer allows. */
const SEATED: ReadonlySet<ProtocolId> = new Set<ProtocolId>(['flare', 'first_steps', 'morning']);

const FLARE: ReliefPick = { kind: 'protocol', id: 'flare' };

export function reliefFor({ how, zones, seatedOnly, gentle, avoidLoad, morningReminder }: ReliefFacts): ReliefPick {
  // A bad day and the flare chip both get the session that loads nothing.
  if (gentle || how === 'flare') return FLARE;
  if (avoidLoad && PICKED_SETS.some(id => id === how)) return FLARE;
  const legOnly = zones.length > 0 && zones.every((zone) => LEG_ZONES.has(zone));
  let pick: ReliefPick;
  if (how === 'first_steps') pick = legOnly && !morningReminder ? { kind: 'zones', ids: reliefIdsFor(zones) } : { kind: 'protocol', id: 'first_steps' };
  else if (how === 'aching') pick = { kind: 'zones', ids: reliefIdsFor(zones) };
  else pick = { kind: 'protocol', id: how };
  if (avoidLoad && zones.includes('achilles') && (pick.kind === 'zones' || pick.id === 'post_run')) return FLARE;
  // Seated only: anything with standing in it gives way to the flare session.
  if (seatedOnly && (pick.kind === 'zones' || !SEATED.has(pick.id))) return FLARE;
  return pick;
}

export { seatedOnlyFor } from '@/entities/relief/safety';
