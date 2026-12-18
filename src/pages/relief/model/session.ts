import { exerciseById, planMeta, type Equipment } from '@/entities/program';
import { PROTOCOLS_BY_ID, routineLocked, type ProtocolPosition } from '@/entities/protocols/routines';
import type { ReliefHow, ReliefPick } from './pick';

/** A list by spot runs each move for a minute: three or four minutes in all. */
export const ZONE_MOVE_SECONDS = 60;

export type ReliefSession = {
  readonly pick: ReliefPick;
  readonly steps: readonly { exerciseId: string; seconds: number; switchAtHalf?: boolean }[];
  readonly seconds: number;
  readonly position: ProtocolPosition | null;
  readonly free: boolean;
  readonly everyone: boolean;
};

type Limits = { equipmentMissing: readonly Equipment[]; settling: boolean };

export function sessionOf(pick: ReliefPick, limits?: Limits): ReliefSession {
  const available = (id: string) => {
    if (!limits) return true;
    const meta = planMeta(id);
    return meta != null && !meta.equipment.some((item) => limits.equipmentMissing.includes(item))
      && !(limits.settling && (meta.fascia || meta.level > 2));
  };
  if (pick.kind === 'protocol') {
    const protocol = PROTOCOLS_BY_ID[pick.id];
    const steps = protocol.steps.filter((step) => available(step.exerciseId));
    return {
      pick,
      steps,
      seconds: steps.reduce((sum, step) => sum + step.seconds, 0),
      position: protocol.position,
      free: protocol.free,
      everyone: protocol.everyone === true,
    };
  }
  const steps = pick.ids.filter(available).map((id) => ({ exerciseId: id, seconds: ZONE_MOVE_SECONDS, switchAtHalf: exerciseById(id).perSide }));
  return { pick, steps, seconds: steps.length * ZONE_MOVE_SECONDS, position: null, free: false, everyone: false };
}

/**
 * Whether the session is closed to her now. The first session ever is free
 * whatever was picked (it is Day 1); after that the Library's rule.
 */
type Access = { entitled: boolean; looking: boolean; firstDone: boolean };

export function sessionLocked(session: ReliefSession, access: Access): boolean {
  if (!access.firstDone) return false;
  return routineLocked({ free: session.free, everyone: session.everyone }, access);
}

export function homeChoice(
  options: readonly { key: ReliefHow; session: ReliefSession }[],
  preference: ReliefHow,
  access: Access,
): ReliefHow {
  const choice = options.find((option) => option.key === preference);
  if (choice && !sessionLocked(choice.session, access)) return preference;
  return options.find((option) => !sessionLocked(option.session, access))?.key ?? preference;
}
