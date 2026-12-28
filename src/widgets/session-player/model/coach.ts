import type { Tempo, TimelineReading } from '@/entities/program';

import { COUNT_IN_FROM, COUNT_IN_TICK_MS } from './count-in';
import type { PlaylistStep } from './use-session-run';

export function introSide(move?: Pick<PlaylistStep, 'fixedSide' | 'perSide'>) {
  return move?.fixedSide ?? (move?.perSide ? 'both' : null);
}

export function coachStepIndex(
  count: number,
  countdown: number | null,
  phase: 'up' | 'hold' | 'down' | 'relax' | 'break' | null,
): number {
  const last = Math.max(0, count - 1);
  if (countdown != null) return Math.min(last, Math.max(0, COUNT_IN_FROM - countdown));
  if (phase === 'break' || phase === 'relax' || phase === 'down') return 0;
  return phase === 'up' ? Math.min(1, last) : last;
}

export function demonstrationPose(elapsedMs: number, last: number, inBetween: boolean): number {
  'worklet';
  if (last < 1) return 0;
  const elapsed = Math.max(0, elapsedMs);
  const step = Math.floor(elapsed / COUNT_IN_TICK_MS);
  if (step >= last) return 1;
  const tween = inBetween && (step + 1) * COUNT_IN_TICK_MS - elapsed <= 160;
  return (step + (tween ? 0.5 : 0)) / last;
}

export function strokeAt(seconds: number, tempo: Tempo): number {
  'worklet';
  const total = tempo.up + tempo.hold + tempo.down;
  if (total <= 0) return 0;
  const elapsed = Math.max(0, seconds) % total;
  if (elapsed < tempo.up) return elapsed / tempo.up;
  if (elapsed < tempo.up + tempo.hold) return 1;
  return tempo.down > 0 ? Math.max(0, (total - elapsed) / tempo.down) : 0;
}

export function poseAt(seconds: number, segment: TimelineReading['segment'] | null, tempo: Tempo | null): number {
  'worklet';
  if (segment == null) return tempo == null ? 1 : strokeAt(seconds, tempo);
  if (segment.kind !== 'work') return 0;
  const elapsed = Math.max(0, seconds - segment.start);
  if (segment.tempo != null) return strokeAt(elapsed, segment.tempo);
  if (segment.reps == null) return 1;
  if (segment.holdSec != null) {
    const repSeconds = segment.seconds / segment.reps;
    return elapsed % repSeconds < segment.holdSec ? 1 : 0;
  }
  return segment.repSec > 0 ? (elapsed % segment.repSec) / segment.repSec : 1;
}

export function sidePrompt(
  side: 'right' | 'left' | null,
  intoSide: number,
  sideLeft: number | undefined,
  reading: TimelineReading | null,
  next: TimelineReading['segment'] | undefined,
  warningSeconds: number,
): 'nextLeft' | 'nextRight' | 'switchLeft' | 'switchRight' | null {
  if (reading?.segment.kind === 'switch') return reading.segment.to === 'left' ? 'switchLeft' : 'switchRight';
  if (side == null || sideLeft == null) return null;
  if (reading == null) {
    if (side === 'right' && sideLeft <= warningSeconds) return 'nextLeft';
    if (side === 'left' && intoSide >= 0 && intoSide < warningSeconds) return 'switchLeft';
  }
  if (next?.kind === 'switch' && sideLeft <= warningSeconds) return next.to === 'left' ? 'nextLeft' : 'nextRight';
  return null;
}
