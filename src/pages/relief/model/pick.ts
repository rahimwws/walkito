import { reliefIdsFor, type LegZone } from '@/entities/leg-zone/relief';
import type { ProtocolId } from '@/entities/protocols';

/**
 * The relief flow's one decision: from where it hurts and how, which existing
 * session runs. Nothing here is new content: every answer is a protocol from
 * `entities/protocols` or the zone table in `entities/leg-zone`.
 *
 * Pure, so the safety rules that override the chips are tested.
 */

/** The answers to "How does it hurt?", in the order they are shown. */
export const RELIEF_HOWS = ['first_steps', 'flare', 'at_work', 'pre_run', 'post_run', 'aching'] as const;
export type ReliefHow = (typeof RELIEF_HOWS)[number];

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
};

/** Above the ankle: the calf, the achilles and the shin. A morning session for
 * these is the zone list rather than three foot moves. */
const LEG_ZONES: ReadonlySet<LegZone> = new Set<LegZone>(['calf', 'soleus', 'achilles', 'tibia', 'tib_ant', 'ankle', 'inner_ankle']);

/** Sessions done sitting or in bed: the only ones a seated-only answer allows. */
const SEATED: ReadonlySet<ProtocolId> = new Set<ProtocolId>(['flare', 'first_steps', 'morning']);

const FLARE: ReliefPick = { kind: 'protocol', id: 'flare' };

export function reliefFor({ how, zones, seatedOnly, gentle }: ReliefFacts): ReliefPick {
  // A bad day and the flare chip both get the session that loads nothing.
  if (gentle || how === 'flare') return FLARE;
  const legOnly = zones.length > 0 && zones.every((zone) => LEG_ZONES.has(zone));
  let pick: ReliefPick;
  if (how === 'first_steps') pick = legOnly ? { kind: 'zones', ids: reliefIdsFor(zones) } : { kind: 'protocol', id: 'first_steps' };
  else if (how === 'aching') pick = { kind: 'zones', ids: reliefIdsFor(zones) };
  else pick = { kind: 'protocol', id: how };
  // Seated only: anything with standing in it gives way to the flare session.
  if (seatedOnly && (pick.kind === 'zones' || !SEATED.has(pick.id))) return FLARE;
  return pick;
}

/** The safety answers that keep every session seated (onboarding's `SEATED`). */
const SEATED_ANSWERS = ['calf', 'pop', 'diabetes', 'fall'];

export function seatedOnlyFor(safety: readonly string[] | undefined): boolean {
  return (safety ?? []).some((value) => SEATED_ANSWERS.includes(value));
}
