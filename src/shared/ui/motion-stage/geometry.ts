import type { ExerciseStep } from '@/shared/config';

import { exerciseMotion as source } from '@/shared/lib/exercise-motion';

export type Point = [number, number];
export type Target = 'left' | 'right' | null;
export type Drawn = NonNullable<Target> | 'both' | 'none' | 'unknown';
export type Phase = 'pose' | 'setup' | 'move' | 'up' | 'hold' | 'down' | 'relax' | 'rest' | 'switch';
export type Mark = {
  kind: 'point' | 'anchor' | 'feel' | 'arrow' | 'press';
  path: Point[];
};
export type Lens = {
  center: Point;
  radius: number;
  source: Point;
  zoom: number;
  focus: Point;
  track?: [Point, Point];
};
export type Step = {
  step: number;
  cueKey: string;
  role: string;
  art: string;
  sha256: string;
  photoSha256: string;
  drawnSide: Drawn;
  originalSide: Drawn;
  sourceConfidence: 'high' | 'medium' | 'low';
  sideEvidence: string;
  hadPhotoOverlay: boolean;
  mirror: 'targetDiffers' | 'never';
  phase: string;
  marks: Mark[];
  lens: Lens | null;
  fit: [number, number, number];
  plainCrop?: [number, number, number];
  motion: { type: 'static' } | { type: 'rig'; frames: Point };
  status: 'ready' | 'review' | 'redraw';
  reason?: string;
  label?: ['arch' | 'grip' | 'knee', number, number, number, number];
};
export type Atlas = {
  file: string;
  sha256: string;
  cols: number;
  rows: number;
  tile: Point;
};
type Entry = { steps: Step[]; atlas: Atlas | null };
export const book = source as unknown as {
  version: 1;
  viewBox: Point;
  exercises: Record<string, Entry>;
};
export const [WIDTH, HEIGHT] = book.viewBox;
export const INK = '#5838C9';
export const isMirrored = (pose: Step, target: Target) =>
  pose.mirror === 'targetDiffers' &&
  (pose.drawnSide === 'left' || pose.drawnSide === 'right') &&
  target != null &&
  target !== pose.drawnSide;
export const flip = ([x, y]: Point): Point => [WIDTH - x, y];
export const sourcePoint = ([x, y]: Point, [dx, dy, w]: Step['fit']): Point => [
  dx + (x * w) / WIDTH,
  dy + (y * w) / WIDTH,
];
export function cueIndex(id: string, index: number, phase: Phase) {
  if (phase === 'setup' || phase === 'switch' || phase === 'relax') return 0;
  if (id === 'heel_raise_plain' || id === 'heel_raise_towel') {
    if (phase === 'up') return 1;
    if (phase === 'down' || phase === 'hold') return 2;
  }
  return index;
}
export function selectStep(id: string, index: number, phase: Phase, review = false) {
  if (phase === 'rest' || !Number.isInteger(index) || index < 0 || index > 2) return null;
  const entry = Object.hasOwn(book.exercises, id) ? book.exercises[id] : undefined;
  const step = entry?.steps[cueIndex(id, index, phase)];
  if (!step || step.status === 'redraw' || (step.status === 'review' && !review)) return null;
  return step;
}
export function plainArt(id: string, index: number, phase: Phase, illustrations: readonly ExerciseStep[], side: Target) {
  if (phase === 'rest') return null;
  const pose = illustrations[cueIndex(id, index, phase)];
  if (pose?.image == null) return null;
  const registered = book.exercises[id]?.steps?.find((step) => step.sha256 === pose.sha256);
  const drawn = registered?.drawnSide ?? pose.drawnSide;
  const mirror = side != null && (drawn === 'left' || drawn === 'right') && drawn !== side;
  const [x, y, zoom] = registered?.plainCrop ?? [0.5, 0.5, 1];
  return {
    image: pose.image,
    mirror,
    zoom,
    left: Math.max(1 - zoom, Math.min(0, 0.5 - x * zoom)),
    top: Math.max(1 - zoom, Math.min(0, 0.5 - y * zoom)),
  };
}
export function stageArt(
  id: string,
  index: number,
  phase: Phase,
  illustrations: readonly ExerciseStep[],
  reduced: boolean,
  window?: Point,
) {
  const step = selectStep(id, index, phase);
  if (!step) return null;
  const matches = (pose: Step) => {
    const art = illustrations[pose.step - 1];
    return typeof art?.image === 'number' && !art.registrationPending && art.cueKey === pose.cueKey && art.sha256 === pose.sha256;
  };
  const image = illustrations[step.step - 1]?.image;
  if (typeof image !== 'number' || !matches(step)) return null;
  const entry = book.exercises[id];
  const top =
    phase === 'hold' && step.phase === 'lower' && (id === 'heel_raise_plain' || id === 'heel_raise_towel');
  const moving = window != null && window[1] > window[0] && !stillPhase(phase) && phase !== 'pose';
  const sheet = !reduced && entry.atlas && entry.steps.every(matches) ? entry.atlas : null;
  const atlas = step.motion.type === 'rig' && (top || moving) ? sheet : null;
  const next = entry.steps[step.step]?.motion;
  const standby = sheet && next?.type === 'rig' ? next.frames[0] : 0;
  return { image, step, atlas, sheet, standby };
}
export function frameAt(value: number, lo: number, hi: number, from: number, to: number) {
  'worklet';
  const t = hi > lo && Number.isFinite(value) ? Math.max(0, Math.min(1, (value - lo) / (hi - lo))) : 0;
  return Math.round(from + (to - from) * t);
}
export function focusAt(track: [Point, Point], fit: Step['fit'], frame: number) {
  'worklet';
  const t = Math.max(0, Math.min(1, frame / 15));
  return {
    x: fit[0] + ((track[0][0] + (track[1][0] - track[0][0]) * t) * fit[2]) / WIDTH,
    y: fit[1] + ((track[0][1] + (track[1][1] - track[0][1]) * t) * fit[2]) / WIDTH,
  };
}
export function edgeAt(center: Point, radius: number, target: { x: number; y: number }) {
  'worklet';
  const dx = target.x - center[0],
    dy = target.y - center[1];
  const scale = radius / Math.max(1, Math.hypot(dx, dy));
  return { x: center[0] + dx * scale, y: center[1] + dy * scale };
}
export function stillPhase(phase: Phase) {
  return phase === 'setup' || phase === 'hold' || phase === 'relax' || phase === 'switch' || phase === 'rest';
}
export type SegmentWindow = {
  start: number;
  tempo: { up: number; hold: number; down: number } | null;
};
export function tempoWindow(segment: SegmentWindow, rep: number, phase: Phase, moveSeconds: number): Point | null {
  if (
    !segment.tempo ||
    moveSeconds <= 0 ||
    !Number.isInteger(rep) ||
    rep < 1 ||
    !(phase === 'up' || phase === 'down')
  )
    return null;
  const { up, hold, down } = segment.tempo;
  const start = segment.start + (rep - 1) * (up + hold + down) + (phase === 'down' ? up + hold : 0);
  const end = start + (phase === 'down' ? down : up);
  return start >= 0 && end > start && end <= moveSeconds ? [start / moveSeconds, end / moveSeconds] : null;
}
type WorkSegment = SegmentWindow & {
  kind: 'work';
  seconds: number;
  repSec: number;
  holdSec: number | null;
  reps: number | null;
  side: Target;
};
type BreakSegment = { kind: 'rest' } | { kind: 'switch'; to: NonNullable<Target> };
export type CoachInput = {
  exerciseId: string;
  pose: number;
  counting: boolean;
  artworkSide: Target;
  segment: WorkSegment | BreakSegment | null;
  rep: {
    phase: 'rep' | 'up' | 'hold' | 'down' | 'relax';
    rep: number | null;
  } | null;
  moveSeconds: number;
  cadence?: { tempo: NonNullable<SegmentWindow['tempo']>; reps: number } | null;
  set?: number;
};
export function coachFrame(input: CoachInput): {
  index: number;
  phase: Phase;
  side: Target;
  window: Point | null;
} {
  const { exerciseId: id, pose, counting, artworkSide, segment, rep, moveSeconds } = input;
  if (segment?.kind === 'switch') return { index: 0, phase: 'switch', side: segment.to, window: null };
  if (segment?.kind === 'rest') return { index: 0, phase: 'rest', side: null, window: null };
  const side = segment ? segment.side : artworkSide;
  if (counting) return { index: pose, phase: 'pose', side, window: null };
  if (id === 'sole_massage' || id === 'foot_roll') {
    return { index: 1, phase: 'pose', side, window: null };
  }
  if (!rep)
    return {
      index: pose,
      phase: id === 'fascia_stretch' ? 'hold' : 'pose',
      side,
      window: null,
    };
  if (rep.phase === 'relax') return { index: 0, phase: 'relax', side, window: null };
  if (rep.phase === 'hold') {
    return {
      index: cueIndex(id, pose, 'hold'),
      phase: 'hold',
      side,
      window: null,
    };
  }
  if (rep.rep == null) return { index: pose, phase: 'pose', side, window: null };
  if (rep.phase === 'up' || rep.phase === 'down') {
    const cadence = input.cadence;
    const timing = segment ?? (cadence ? { start: 0, tempo: cadence.tempo } : null);
    const ordinal = !segment && cadence ? ((input.set ?? 1) - 1) * cadence.reps + rep.rep : rep.rep;
    return {
      index: cueIndex(id, pose, rep.phase),
      phase: rep.phase,
      side,
      window: timing ? tempoWindow(timing, ordinal, rep.phase, moveSeconds) : null,
    };
  }
  return { index: pose, phase: 'pose', side, window: null };
}

export type Stroke = {
  d: string;
  stroke: string;
  strokeWidth: number;
  fill: string;
  opacity: number;
};
const xy = ([x, y]: Point) => `${x} ${y}`;
const circle = ([x, y]: Point, r: number) =>
  `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
export function guides(step: Step, phase: Phase, withLabel = false, frame?: number | 'live'): Stroke[] {
  const paths: Stroke[] = [];
  function stroke(d: string, w: number, stroke = INK, fill = 'none', opacity = 1) {
    paths.push({ d, stroke, strokeWidth: w, fill, opacity });
  }
  function pin(p: Point) {
    stroke(circle(p, 5.6), 2.7, 'white', INK);
  }
  function leader(p: Point, q: Point) {
    const d = `M${xy(p)}L${xy(q)}`;
    stroke(d, 4.4, 'white');
    stroke(d, 1.8, '#8167D3');
  }
  if (step.lens) {
    const { center, radius, focus } = step.lens;
    const track = step.lens.track;
    if (!track || frame !== 'live') {
      const [x, y] = sourcePoint(focus, step.fit);
      const target = track && typeof frame === 'number' ? focusAt(track, step.fit, frame) : { x, y };
      const edge = edgeAt(center, radius, target);
      leader([edge.x, edge.y], [target.x, target.y]);
      pin([target.x, target.y]);
    }
    stroke(circle(center, radius), 4, 'white');
    stroke(circle(center, radius + 2.25), 1, '#351D5A', 'none', 0.1);
  }
  if (withLabel && step.label) {
    const [, x, y, tx, ty] = step.label;
    leader([x, y], [tx, ty]);
  }
  for (const { kind, path } of step.marks) {
    const p = path[0],
      end = path[path.length - 1];
    if (kind === 'point') {
      pin(p);
      continue;
    }
    const draw = (last: Point) => `M${xy(p)}${path.length === 3 ? `Q${xy(path[1])} ` : 'L'}${xy(last)}`;
    if (kind === 'feel' || kind === 'anchor') {
      if (kind === 'feel') stroke(draw(end), 25, INK, 'none', 0.22);
      stroke(draw(end), 9.2, 'white');
      stroke(draw(end), 4.9);
      continue;
    }
    if (stillPhase(phase)) continue;
    const prev = path[path.length - 2];
    const length = Math.hypot(end[0] - prev[0], end[1] - prev[1]);
    const dx = (end[0] - prev[0]) / length,
      dy = (end[1] - prev[1]) / length;
    const size = kind === 'press' ? 13 : 17;
    const a = end[0] - size * dx,
      b = end[1] - size * dy,
      h = size * 0.82;
    const tip = `M${a + h * dy} ${b - h * dx}L${xy(end)}L${a - h * dy} ${b + h * dx}Z`;
    const d = draw([a + dx, b + dy]);
    stroke(d, 12.8, 'white');
    stroke(tip, 9, 'white', 'white');
    stroke(d, 8);
    stroke(tip, 4, INK, INK);
  }
  return paths;
}
