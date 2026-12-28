import { planMeta, type Equipment } from '@/entities/program';
import {
  ONBOARDING_STARTER, PROTOCOLS_BY_ID, PICKED_SETS, adaptProtocol, openToEveryone, protocolForSide, routineLocked, timedStep,
  type MovementLimits, type ProtocolPosition, type ProtocolStep,
} from '@/entities/protocols/routines';
import { ACHILLES_RELIEF } from '@/shared/lib/exercise-dose';
import type { ReliefHow, ReliefPick } from './pick';

/** A list by spot runs each move for a minute: three or four minutes in all. */
export const ZONE_MOVE_SECONDS = 60;

export type ReliefSession = {
  readonly softened?: boolean;
  readonly pick: ReliefPick;
  readonly steps: readonly ProtocolStep[];
  readonly seconds: number;
  readonly position: ProtocolPosition | null;
  readonly free: boolean;
  readonly everyone: boolean;
};

type Limits = MovementLimits & { equipmentMissing: readonly Equipment[]; settling: boolean; side?: 'left' | 'right' | 'both' | null; starter?: boolean };

export function sessionOf(pick: ReliefPick, limits?: Limits): ReliefSession {
  const available = (id: string) => {
    if (!limits) return true;
    const meta = planMeta(id);
    return meta != null && !meta.equipment.some((item) => limits.equipmentMissing.includes(item))
      && !(limits.settling && (meta.fascia || meta.level > 2));
  };
  if (pick.kind === 'protocol') {
    const source = limits?.starter && pick.id === 'first_steps' ? ONBOARDING_STARTER : PROTOCOLS_BY_ID[pick.id];
    const protocol = adaptProtocol(protocolForSide(source, limits?.side), limits ?? {});
    const keepWhole = PICKED_SETS.some(id => id === pick.id) || (pick.id === 'post_run' && limits?.achilles);
    const steps = keepWhole ? protocol.steps : protocol.steps.filter((step) => available(step.exerciseId));
    return {
      pick,
      steps,
      seconds: steps.reduce((sum, step) => sum + step.seconds, 0),
      position: protocol.position,
      free: protocol.free,
      everyone: protocol.everyone === true,
    };
  }
  const ids = limits?.achilles || pick.ids.includes('heel_raise_seated') ? ACHILLES_RELIEF : pick.ids.filter(available);
  const steps = ids.map((id) => timedStep(id, ZONE_MOVE_SECONDS));
  return { pick, steps, seconds: steps.reduce((sum, step) => sum + step.seconds, 0), position: null, free: false, everyone: openToEveryone('aching') };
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
