import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { mirroredFor } from '@/shared/lib/exercise-side';
import { doseTimeline, selectedDose, timelineAt } from '@/shared/lib/exercise-dose';

import { guideFrame, stepAt, type Timing } from './timing';

test('every guide, including moves outside the library, has a matching drawn cover', () => {
  const guides = readFileSync(join(import.meta.dir, 'sources.ts'), 'utf8');
  const covers = readFileSync(join(import.meta.dir, '../../config/exercise-covers.ts'), 'utf8');
  const ids = [...guides.matchAll(/^  (\w+): \{/gm)].map(([, id]) => id);
  const drawn = [...covers.matchAll(/^  (\w+): require\('@assets\/exercise-(?:guides|covers)\/\1(?:-start|-middle)?\.webp'\),/gm)];
  expect(drawn.map(([, id]) => id).sort()).toEqual(ids.sort());
});

test('counted moves advance once per drawn rep, including both landings or starts in a loop', () => {
  const source = readFileSync(join(import.meta.dir, 'sources.ts'), 'utf8');
  for (const [id, sets, reps, sides, perLoop] of [
    ['heel_raise_step', 3, 8, 2, 1],
    ['big_toe_press', 2, 10, 1, 1],
    ['ankle_rocks', 2, 10, 2, 1],
    ['split_squat', 2, 8, 2, 1],
    ['side_hop_hold', 2, 6, 1, 2],
    ['star_reach', 1, 2, 2, 1],
    ['split_step', 2, 4, 1, 2],
    ['tibialis_raise', 3, 10, 1, 1],
  ] as const) {
    const timing: Timing = JSON.parse(source.match(new RegExp(`${id}: \\{[^}]+timing: (\\{.+\\}),`))![1]);
    const dose = selectedDose(id)!;
    const timeline = doseTimeline(dose);
    expect(dose.sets).toBe(sets);
    expect(dose.reps).toBe(reps);
    expect(dose.perSide).toBe(sides === 2);
    expect(dose.repSec).toBe(timing.frames / timing.fps / perLoop);
    if (id === 'big_toe_press') expect(timing.top[1] - timing.top[0] + 1).toBe(3 * timing.fps);
    for (const work of timeline) {
      if (work.kind !== 'work') continue;
      for (let n = 0; n < reps; n++) {
        const sec = n * work.repSec;
        expect(timelineAt(timeline, work.start + sec)?.rep?.rep).toBe(n + 1);
        expect(guideFrame(timing, sec, { period: work.repSec })).toBe((n % perLoop) * timing.frames / perLoop);
        expect(timelineAt(timeline, work.start + sec + work.repSec - 0.001)?.rep?.rep).toBe(n + 1);
      }
    }
  }
  expect(selectedDose('march_heel_raise')).toEqual({ sets: 1, holdSec: 60, perSide: false });
});

test('toe spread reaches both outer toes before holding, without lifting them during the hold', () => {
  const source = readFileSync(join(import.meta.dir, 'sources.ts'), 'utf8');
  const timing: Timing = JSON.parse(source.match(/toe_spread: \{[^}]+timing: (\{.+\}),/)![1]);
  const pace = { tempo: { up: 86 / 30, hold: 5, down: 46 / 30 } };
  expect(timing.steps).toEqual([0, 32, 50]);
  expect(timing.top).toEqual([86, 145]);
  for (let frame = 0; frame < 282; frame++) {
    const expected = frame < 86 ? frame : frame < 236 ? 86 : frame - 90;
    expect(guideFrame(timing, frame / 30, pace)).toBe(expected);
  }
  expect(guideFrame(timing, 9.4, pace)).toBe(0);
});

const stretch: Timing = {
  fps: 30, background: '#F8F3ED', side: 'left', frames: 293, opening: [0, 106], loop: [107, 292],
  top: [165, 224], stay: true, after: 'back', steps: [0, 66, 107],
};

test('the setup plays once, including both ends of each section', () => {
  for (let frame = 0; frame < 900; frame++) {
    expect(guideFrame(stretch, frame / 30)).toBe(frame < 107 ? frame : 107 + (frame - 107) % 186);
  }
  expect([0, 65, 66, 106, 107, 292].map(frame => stepAt(stretch, frame))).toEqual([0, 0, 1, 1, 2, 2]);
  expect(stepAt({ ...stretch, steps: [0, null, 80] }, 79)).toBe(0);
});

test('a plain countdown holds for the catalogue duration, not the demo duration', () => {
  const pose = (s: number) => guideFrame(stretch, s, { hold: 10 });
  expect(pose(0)).toBe(0);
  expect(pose(5.5)).toBe(165);
  expect(pose(7.3)).toBe(161);
  expect(pose(15.49)).toBeGreaterThanOrEqual(161);
  expect(pose(15.5)).toBe(225);
  expect(pose(18)).toBeGreaterThanOrEqual(107);
});

test('an explicit hold releases only when the rest starts, and repeats without setup', () => {
  const pose = (s: number) => guideFrame(stretch, s, { period: 15, hold: 10, skipOpening: true });
  expect(pose(0)).toBe(107);
  expect(pose(9.9)).toBeLessThanOrEqual(165);
  expect(pose(10)).toBe(225);
  expect(pose(14)).toBe(292);
  expect(pose(15)).toBe(107);
});

test('a single hold releases into the break and stays at rest until the next segment', () => {
  expect(guideFrame(stretch, 9.999, { hold: 10, period: 10 })).toBeGreaterThanOrEqual(161);
  expect([0, 1, 3, 10].map(s => guideFrame(stretch, s, { releasing: true }))).toEqual([225, 255, 292, 292]);
});

test('a tempo controls lift, hold and lowering, and a rolling move does not stop', () => {
  const move: Timing = { ...stretch, frames: 150, opening: null, loop: [0, 149], top: [60, 89], stay: false };
  const pose = (s: number) => guideFrame(move, s, { tempo: { up: 3, hold: 2, down: 3 } });
  expect([0, 1.5, 3, 5, 6.5, 8].map(pose)).toEqual([0, 30, 60, 90, 120, 0]);
  expect(guideFrame(move, 4, { hold: 30 })).toBe(120);
  expect(guideFrame(move, 1, { period: 2 })).toBe(75);
});

test('a counted six-rebound guide plays one continuous hop at a time without repeating the setup', () => {
  const source = readFileSync(join(import.meta.dir, 'sources.ts'), 'utf8');
  const hops: Timing = JSON.parse(source.match(/pogo_hops: \{[^}]+timing: (\{.+\}),/)![1]);
  for (let rep = 0; rep < 10; rep++) {
    const at = rep * 0.4;
    const frames = Array.from({ length: 12 }, (_, i) => guideFrame(hops, at + i / 30, { period: 0.4 }));
    const start = 15 + (rep % 6) * 11;
    expect([...new Set(frames)]).toEqual(Array.from({ length: 11 }, (_, i) => start + i));
  }
  expect(guideFrame(hops, 0)).toBe(0);
});

test('every drawn guide has a complete loop, three poses and its own working side', () => {
  const source = readFileSync(join(import.meta.dir, 'sources.ts'), 'utf8');
  const entries = [...source.matchAll(/^  (\w+): \{[^}]+timing: (\{.+\}),$/gm)];
  const catalogue = readFileSync(join(import.meta.dir, '../../config/exercise-photos.ts'), 'utf8');
  const ids = [...catalogue.matchAll(/^  (\w+): \[$/gm)].map(match => match[1]);
  expect(ids).toHaveLength(38);
  expect(entries.map(match => match[1]).sort()).toEqual(ids.sort());
  for (const [, id, json] of entries) {
    const timing: Timing = JSON.parse(json);
    const { side, steps, loop, fps, frames, top } = timing;
    expect(source).toContain(`@assets/exercise-guides/${id}.mp4`);
    expect(steps).toHaveLength(3);
    expect(steps.map(frame => stepAt(timing, frame!))).toEqual([0, 1, 2]);
    expect(mirroredFor('left', side)).toBe(side === 'right');
    expect(mirroredFor('right', side)).toBe(side === 'left');
    expect(guideFrame(timing, frames / fps)).toBe(loop[0]);
    expect(guideFrame(timing, (frames - 1) / fps)).toBe(loop[1]);
    if (timing.stay) {
      for (const hold of [5, 10, 20, 30]) {
        expect(guideFrame(timing, top[0] / fps, { hold })).toBe(top[0]);
        expect(guideFrame(timing, top[0] / fps + hold - 1 / fps, { hold })).toBeWithin(top[0] - 4, top[0] + 1);
        expect(guideFrame(timing, top[0] / fps + hold, { hold })).toBe(top[1] + 1);
      }
    }
  }
});
