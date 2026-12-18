import type { Intake } from '@/entities/profile';
import { IN_SESSION_STOP_PAIN } from '@/entities/program';

type Report = Pick<Intake, 'completedAt' | 'safety' | 'morningPain'> & { motionStopped?: boolean };

export function movementPause(intake: Report | null, now = Date.now()) {
  if (!intake || new Date(intake.completedAt).toDateString() !== new Date(now).toDateString()) return null;
  if (intake.safety?.some((value) => value !== 'none')) return 'safety';
  if (intake.motionStopped) return 'stop';
  if ((intake.morningPain ?? 0) >= IN_SESSION_STOP_PAIN) return 'high';
  return null;
}
