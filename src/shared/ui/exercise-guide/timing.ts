import type { ArtworkEdge } from './framing';

type Span = readonly [number, number];

export type Timing = {
  fps: number;
  frames: number;
  background: string;
  side: 'left' | 'right' | 'both' | 'none';
  opening: Span | null;
  loop: Span;
  repsPerLoop?: number;
  top: Span;
  after: 'back' | 'cut' | 'cycle';
  stay: boolean;
  steps: readonly (number | null)[];
};

export type Guide = {
  video: number;
  poster: number;
  first: number;
  edge?: ArtworkEdge;
  timing: Timing;
};
export type Pace = {
  tempo?: { up: number; hold: number; down: number } | null;
  hold?: number;
  period?: number;
  skipOpening?: boolean;
  releasing?: boolean;
};

export function stepAt({ steps }: Timing, frame: number) {
  'worklet';
  let step = 0;
  let start = -1;
  for (let i = 0; i < steps.length; i++) {
    const at = steps[i];
    if (at != null && at <= frame && at >= start) {
      step = i;
      start = at;
    }
  }
  return step;
}

export function guideFrame(timing: Timing, seconds: number, pace?: Pace) {
  'worklet';
  const { fps, loop: [first, last], top: [peak, release], stay } = timing;
  const { tempo, period, hold, skipOpening } = pace ?? {};
  const opening = skipOpening || (period && timing.repsPerLoop) ? 0 : first / fps;
  const time = Math.max(0, seconds) + 1e-8;
  if (pace?.releasing) return Math.min(last, release + 1 + Math.floor(time * fps));
  if (time < opening) return Math.floor(time * fps);
  const elapsed = time - opening;
  const length = last - first + 1;
  if (!tempo && !(stay && hold)) {
    const frames = period ? elapsed * length / (period * (timing.repsPerLoop ?? 1)) : elapsed * fps;
    return first + Math.floor((frames + 1e-6) % length);
  }

  const lift = (peak - first) / fps;
  const lower = (last - release) / fps;
  const duration = hold ?? 0;
  const cycle = tempo ? tempo.up + tempo.hold + tempo.down : period ?? lift + duration + lower;
  const into = period && period === duration ? time : period ? time % period : elapsed % cycle;
  const up = tempo?.up ?? (period ? Math.min(lift, duration * 0.4) : lift);
  const downAt = tempo ? up + tempo.hold : period ? duration : up + duration;
  const down = tempo?.down ?? Math.min(lower, cycle - downAt);
  const start = period && time < period ? opening : 0;
  if (into < start + up) {
    return first + Math.floor((peak - first) * (into - start) / up);
  }
  if (into < downAt) {
    if (stay && tempo) return peak;
    const drift = (1 - Math.cos((into - start - up) * Math.PI / 1.8)) / 2;
    return peak - Math.round(Math.min(4, peak - first) * drift);
  }
  if (into >= downAt + down) return last;
  return Math.min(last, release + 1 + Math.floor((last - release) * (into - downAt) / down));
}
