import { expect, test } from 'bun:test';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  book,
  coachFrame,
  cueIndex,
  flip,
  focusAt,
  frameAt,
  guides,
  HEIGHT,
  isMirrored,
  selectStep,
  sourcePoint,
  tempoWindow,
  WIDTH,
  type Point,
  type CoachInput,
} from './geometry';

const assets = join(import.meta.dir, '../../../../assets');
const artRoot = process.env.WALKITO_ART_DIR ?? join(assets, 'exercise-art');
const digest = (file: string) => createHash('sha256').update(readFileSync(file)).digest('hex');
const steps = Object.values(book.exercises).flatMap((e) => e.steps);
const catalogue = readFileSync(join(import.meta.dir, '../../config/exercise-photos.ts'), 'utf8');
const stills = new Map(Array.from(
  catalogue.matchAll(/image: require\('@assets\/([^']+)'\), sha256: '([a-f0-9]+)'.*cueKey: '([^']+)'/g),
  ([, path, sha256, cue]) => [cue, { path, sha256 }] as const,
));
const calibrated = (id: string) => book.exercises[id].steps.every(s => stills.get(s.cueKey)?.sha256 === s.sha256);

function bounds([x, y]: Point, pad = 0) {
  expect(x).toBeGreaterThanOrEqual(pad);
  expect(x).toBeLessThanOrEqual(WIDTH - pad);
  expect(y).toBeGreaterThanOrEqual(pad);
  expect(y).toBeLessThanOrEqual(HEIGHT - pad);
}
function point(p: Point, pad = 0) {
  bounds(p, pad);
  bounds(flip(p), pad);
  expect(flip(flip(p))[0]).toBeCloseTo(p[0], 8);
  expect(flip(flip(p))[1]).toBeCloseTo(p[1], 8);
}
function dimensions(file: string): Point {
  const b = readFileSync(file);
  expect(b.subarray(8, 12).toString()).toBe('WEBP');
  const h = b.subarray(12, 16).toString();
  if (h === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (h === 'VP8L') {
    const word = b.readUInt32LE(21);
    return [1 + (word & 16383), 1 + ((word >>> 14) & 16383)];
  }
  expect(h).toBe('VP8 ');
  return [b.readUInt16LE(26) & 16383, b.readUInt16LE(28) & 16383];
}
test('complete one-to-one inventory, including marked exceptions', () => {
  expect(book.version).toBe(1);
  expect(Object.keys(book.exercises)).toHaveLength(31);
  expect(steps).toHaveLength(93);
  expect(new Set(steps.map((s) => s.cueKey)).size).toBe(93);
  expect(new Set(steps.map((s) => s.art)).size).toBe(93);
  expect(stills.size).toBe(38 * 3);
  for (const [cue, still] of stills) {
    const legacy = still.path.startsWith('exercise-art/');
    const file = legacy ? join(artRoot, still.path.slice('exercise-art/'.length)) : join(assets, still.path);
    expect(digest(file)).toBe(still.sha256);
    expect(dimensions(file)).toEqual(legacy ? [1080, 810] : [960, 720]);
    if (legacy) {
      const pose = steps.find(s => s.cueKey === cue)!;
      expect(still.path).toBe(`exercise-art/${pose.art}.webp`);
      expect(still.sha256).toBe(pose.sha256);
    }
  }
});
test('Metro registers exactly the motion sheets the current poses use', () => {
  const registry = readFileSync(join(import.meta.dir, 'atlas-sources.ts'), 'utf8');
  const paths = registry.matchAll(/(\w+):\s*require\(['"]@assets\/exercise-motion\/([^'"]+)['"]\)/g);
  const registered = Object.fromEntries(Array.from(paths, ([, id, file]) => [id, file]));
  const expected = Object.entries(book.exercises).flatMap(([id, entry]) => entry.atlas && calibrated(id) ? [[id, entry.atlas.file]] : []);
  expect(registered).toEqual(Object.fromEntries(expected));
});
for (const [id, entry] of Object.entries(book.exercises)) {
  test(`${id}: key order, SHA, bounds, phase, mirroring`, () => {
    expect(entry.steps.map((s) => s.step)).toEqual([1, 2, 3]);
    expect(new Set(entry.steps.map((s) => s.art))).toEqual(new Set([1, 2, 3].map((j) => `${id}-${j}`)));
    if (entry.atlas && calibrated(id)) {
      const file = join(assets, 'exercise-motion', entry.atlas.file);
      expect(digest(file)).toBe(entry.atlas.sha256);
      expect(dimensions(file)).toEqual([
        entry.atlas.cols * entry.atlas.tile[0],
        entry.atlas.rows * entry.atlas.tile[1],
      ]);
    }
    for (const s of entry.steps) {
      const still = stills.get(s.cueKey)!;
      expect(still.path).toMatch(new RegExp(`^exercise-(?:art|guides|covers)/${id}(?:-[\\w]+)?\\.webp$`));
      expect(still.sha256).not.toBe(s.photoSha256);
      const camel = id.replace(/_([a-z])/g, (_, x: string) => x.toUpperCase());
      expect(s.cueKey).toBe(`exercises.${camel}.step${s.step}`);
      expect(s.phase.length).toBeGreaterThan(0);
      expect(s.sideEvidence.length).toBeGreaterThan(10);
      expect(isMirrored(s, null)).toBe(false);
      expect(isMirrored(s, 'right')).toBe(s.drawnSide === 'left');
      expect(isMirrored(s, 'left')).toBe(s.drawnSide === 'right');
      const index = s.step - 1;
      if (s.status !== 'ready') {
        expect(s.reason).toBeTruthy();
        expect(selectStep(id, index, 'pose')).toBeNull();
      }
      if (s.status === 'redraw') {
        expect(s.marks).toHaveLength(0);
        expect(s.lens).toBeNull();
        expect(s.motion.type).toBe('static');
        expect(selectStep(id, index, 'pose', true)).toBeNull();
        continue;
      }
      expect(selectStep(id, index, 'pose', true)?.art).toBe(s.art);
      expect(s.marks.length).toBeGreaterThan(0);
      for (const m of s.marks) {
        expect(m.path.length).toBeGreaterThanOrEqual(m.kind === 'point' ? 1 : 2);
        expect(m.path.length).toBeLessThanOrEqual(3);
        for (const p of m.path) point(p, m.kind === 'point' ? 7 : 5);
        if (m.kind === 'arrow' || m.kind === 'press') {
          const [a, b] = m.path.slice(-2);
          expect(Math.hypot(b[0] - a[0], b[1] - a[1])).toBeGreaterThan(18);
          point(b, 17);
        }
      }
      if (s.label) {
        point([s.label[1], s.label[2]], 18);
        point([s.label[3], s.label[4]]);
      }
      if (s.lens) {
        const l = s.lens;
        expect(l.zoom).toBeGreaterThan(1);
        point(l.center, l.radius + 3);
        point(l.source);
        point(l.focus);
        if (l.track) {
          expect(s.motion.type).toBe('rig');
          for (let frame = 0; frame < 16; frame++) {
            const target = focusAt(l.track, s.fit, frame);
            point([target.x, target.y], 7);
            expect(Math.hypot(target.x - l.center[0], target.y - l.center[1])).toBeGreaterThan(l.radius + 7);
            const paths = guides(s, 'move', true, frame);
            expect(paths.every((p) => !p.d.includes('NaN'))).toBe(true);
          }
        }
        const focus = sourcePoint(l.focus, s.fit);
        point(focus, 7);
        expect(Math.hypot(focus[0] - l.center[0], focus[1] - l.center[1])).toBeGreaterThan(l.radius + 6);
        expect(Math.hypot(l.focus[0] - l.source[0], l.focus[1] - l.source[1]) * l.zoom).toBeLessThan(l.radius);
      }
      for (const mark of guides(s, 'pose', true)) expect(mark.d).not.toMatch(/NaN|undefined|Infinity/);
      const held = guides(s, 'hold');
      expect(held.some((p) => p.strokeWidth === 8)).toBe(false);
      if (s.motion.type === 'rig') {
        expect(entry.atlas).not.toBeNull();
        const [a, b] = s.motion.frames;
        for (const v of [a, b]) {
          expect(Number.isInteger(v)).toBe(true);
          expect(v >= 0 && v < entry.atlas!.cols * entry.atlas!.rows).toBe(true);
        }
        expect(frameAt(-2, 0, 1, a, b)).toBe(a);
        expect(frameAt(2, 0, 1, a, b)).toBe(b);
        expect(frameAt(0.5, 0, 1, a, b)).toBe(frameAt(0.5, 0, 1, b, a));
      }
    }
  });
}
test('live timeline owns direction, hold, rest and switch', () => {
  const segment = { start: 45, tempo: { up: 3, hold: 2, down: 3 } };
  expect(tempoWindow(segment, 2, 'up', 100)).toEqual([0.53, 0.56]);
  expect(tempoWindow(segment, 2, 'hold', 100)).toBeNull();
  expect(tempoWindow(segment, 2, 'down', 100)).toEqual([0.58, 0.61]);
  expect(tempoWindow({ start: 0, tempo: null }, 1, 'up', 8)).toBeNull();
  for (const id of ['heel_raise_plain', 'heel_raise_towel']) {
    expect(cueIndex(id, 0, 'down')).toBe(2);
    expect(cueIndex(id, 2, 'up')).toBe(1);
    const lower = selectStep(id, 0, 'down')!;
    expect(lower.phase).toBe('lower');
    const shaft = lower.marks.find((m) => m.kind === 'arrow')!.path;
    expect(shaft[1][1]).toBeGreaterThan(shaft[0][1]);
    expect(selectStep(id, 1, 'rest')).toBeNull();
    expect(selectStep(id, 2, 'switch')?.step).toBe(1);
    expect(selectStep(id, 2, 'relax')?.step).toBe(1);
  }
  for (const index of [0, 1, 2]) {
    expect(selectStep('foot_roll', index, 'move')?.art).toBe(`foot_roll-${index + 1}`);
    expect(selectStep('foot_roll', index, 'move', true)?.art).toBe(`foot_roll-${index + 1}`);
  }
  expect(selectStep('foot_roll', 1, 'move')?.motion).toEqual({ type: 'rig', frames: [7, 0] });
  expect(selectStep('foot_roll', 2, 'move')?.motion).toEqual({ type: 'rig', frames: [0, 15] });
  expect(selectStep('heel_raise_plain', -1, 'move')).toBeNull();
  expect(selectStep('constructor', 0, 'move')).toBeNull();
});
test('adapt the current coach without a second timer', () => {
  const work = {
    kind: 'work',
    start: 8,
    seconds: 16,
    reps: 2,
    holdSec: null,
    repSec: 0,
    side: 'left',
    tempo: { up: 3, hold: 2, down: 3 },
  } as const;
  const state: CoachInput = {
    exerciseId: 'heel_raise_plain',
    pose: 0,
    counting: false,
    artworkSide: 'right',
    moveSeconds: 32,
    segment: work,
    rep: { phase: 'down', rep: 2 },
  };
  expect(coachFrame(state)).toEqual({
    index: 2,
    phase: 'down',
    side: 'left',
    window: [21 / 32, 24 / 32],
  });
  expect(coachFrame({ ...state, counting: true })).toEqual({
    index: 0,
    phase: 'pose',
    side: 'left',
    window: null,
  });
  expect(coachFrame({ ...state, rep: { phase: 'hold', rep: 2 } })).toEqual({
    index: 2,
    phase: 'hold',
    side: 'left',
    window: null,
  });
  expect(coachFrame({ ...state, segment: { kind: 'switch', to: 'left' } })).toEqual({
    index: 0,
    phase: 'switch',
    side: 'left',
    window: null,
  });
  expect(coachFrame({ ...state, segment: { kind: 'rest' } }).phase).toBe('rest');
  expect(coachFrame({ ...state, segment: null }).window).toBeNull();
  const normal: CoachInput = {
    ...state,
    exerciseId: 'toe_spread',
    pose: 2,
    segment: { ...work, side: null, tempo: null, repSec: 8 },
    rep: { rep: 2, phase: 'rep' },
  };
  expect(coachFrame(normal)).toEqual({
    index: 2,
    side: null,
    phase: 'pose',
    window: null,
  });
  expect(coachFrame({ ...normal, rep: { rep: null, phase: 'hold' } }).phase).toBe('hold');
  for (const id of ['foot_roll', 'hip_abduction', 'heel_toe_walk', 'ankle_rocks']) {
    expect(coachFrame({ ...normal, exerciseId: id }).window).toBeNull();
  }
});
